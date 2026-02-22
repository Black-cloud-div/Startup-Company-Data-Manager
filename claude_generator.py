"""
AI data generation service using Anthropic Claude API.

Generates 10 startup companies across 5 industries (2 per industry),
each with 3-4 products. Implements retry logic with up to 3 attempts.
"""
import json
import time
import anthropic
from tqdm import tqdm
from app.core.config import settings

# 5 distinct industries — 2 companies will be generated per industry
INDUSTRIES = [
    "FinTech",
    "HealthTech",
    "EdTech",
    "CleanTech",
    "AI & SaaS",
]

COMPANY_PROMPT_TEMPLATE = """
You are a creative startup data generator. Generate a realistic startup company in the {industry} industry.
Return ONLY a valid JSON object with EXACTLY this structure (no extra text, no markdown, no code fences):

{{
  "name": "Company Name",
  "tagline": "Short catchy tagline under 10 words",
  "description": "2-3 sentence description of what the company does",
  "industry": "{industry}",
  "founded_year": 2020,
  "employee_count": 50,
  "headquarters": "City, Country",
  "website_url": "www.companyname.com",
  "products": [
    {{
      "name": "Product Name",
      "description": "What this product does in 1-2 sentences",
      "target_audience": "Who this product is for",
      "key_features": "• Feature 1\\n• Feature 2\\n• Feature 3\\n• Feature 4\\n• Feature 5",
      "pricing_model": "Freemium / Subscription / One-time / Usage-based"
    }}
  ]
}}

Requirements:
- founded_year must be between 2015 and 2024
- employee_count must be between 10 and 500
- Include EXACTLY {num_products} products
- Make the company name unique and realistic for the {industry} sector
- This is company number {company_num} in the {industry} industry, make it distinct from others
- Return ONLY the JSON object, nothing else
"""


def _call_claude_with_retry(
    client: anthropic.Anthropic,
    industry: str,
    company_num: int,
    num_products: int,
    max_retries: int = 3,
) -> dict:
    """
    Call Claude API to generate one company's data with retry logic.
    Raises RuntimeError if all attempts fail.
    """
    prompt = COMPANY_PROMPT_TEMPLATE.format(
        industry=industry,
        company_num=company_num,
        num_products=num_products,
    )

    for attempt in range(1, max_retries + 1):
        try:
            message = client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=1024,
                messages=[{"role": "user", "content": prompt}],
            )
            raw_text = message.content[0].text.strip()

            # Strip markdown code fences if Claude accidentally includes them
            if raw_text.startswith("```"):
                raw_text = raw_text.split("```")[1]
                if raw_text.startswith("json"):
                    raw_text = raw_text[4:]
                raw_text = raw_text.strip()

            data = json.loads(raw_text)
            # Ensure industry field matches what we expect
            data["industry"] = industry
            return data

        except (json.JSONDecodeError, KeyError, IndexError) as e:
            print(f"  ⚠ Attempt {attempt}/{max_retries} failed (parse error): {e}")
        except anthropic.APIError as e:
            print(f"  ⚠ Attempt {attempt}/{max_retries} failed (API error): {e}")

        if attempt < max_retries:
            wait_seconds = 2 ** attempt  # Exponential back-off: 2s, 4s
            print(f"  ↺ Retrying in {wait_seconds}s...")
            time.sleep(wait_seconds)

    raise RuntimeError(
        f"Failed to generate company {company_num} in industry '{industry}' "
        f"after {max_retries} attempts."
    )


def generate_startup_data(output_path: str = "backend/app/startup_data.json") -> dict:
    """
    Main entry point.

    Generates 10 companies (2 per industry across 5 industries), each with
    3-4 products. Saves the result to `output_path` and returns the dict.
    """
    if not settings.ANTHROPIC_API_KEY:
        raise ValueError(
            "ANTHROPIC_API_KEY is not set. "
            "Please set it in your .env file or environment."
        )

    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    companies = []
    company_counter = 0

    print("🚀 Starting AI data generation with Claude...")
    print(f"   Generating 10 companies across {len(INDUSTRIES)} industries\n")

    # Creating a single flat list of (industry, idx_in_industry) for the progress bar
    tasks = [(ind, i) for ind in INDUSTRIES for i in range(1, 3)]
    
    with tqdm(total=len(tasks), desc="Generating companies", unit="company", bar_format="{l_bar}{bar}| {n_fmt}/{total_fmt} [{elapsed}<{remaining}, {rate_fmt}{postfix}]") as pbar:
        for industry, idx_in_industry in tasks:
            company_counter += 1
            # Alternate between 3 and 4 products for variety
            num_products = 3 if idx_in_industry % 2 == 1 else 4

            pbar.set_postfix_str(f"Currently processing: {industry} (#{idx_in_industry})")

            company_data = _call_claude_with_retry(
                client=client,
                industry=industry,
                company_num=idx_in_industry,
                num_products=num_products,
            )
            companies.append(company_data)
            
            pbar.update(1)

            # Be polite to the API — avoid rate limiting
            if company_counter < len(tasks):
                time.sleep(0.5)

    result = {"companies": companies}

    # Write to disk
    import os
    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2, ensure_ascii=False)

    print(f"\n✅ Data generation complete! {len(companies)} companies saved to {output_path}")
    return result


if __name__ == "__main__":
    # Allow running as a standalone script:
    # python -m app.services.claude_generator
    import sys
    output = sys.argv[1] if len(sys.argv) > 1 else "backend/app/startup_data.json"
    generate_startup_data(output_path=output)
