"""
Data loader service: reads startup_data.json and seeds the database.
Skips companies that already exist (idempotent).
"""
import json
import os
from sqlalchemy.orm import Session

from app import crud, schemas


DATA_FILE = os.path.join(os.path.dirname(__file__), "..", "startup_data.json")


def load_startup_data(db: Session) -> None:
    """
    Read startup_data.json and insert companies + products into the DB.
    Companies are matched by name to prevent duplicate inserts.
    """
    abs_path = os.path.abspath(DATA_FILE)

    if not os.path.exists(abs_path):
        print(f"⚠ startup_data.json not found at {abs_path}. Skipping seed.")
        return

    with open(abs_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    companies = data.get("companies", [])
    inserted = 0
    skipped = 0

    for company_dict in companies:
        # Idempotency check: skip if a company with the same name already exists
        existing = crud.get_company_by_name(db, company_dict["name"])
        if existing:
            skipped += 1
            continue

        # Build nested products list
        raw_products = company_dict.pop("products", [])
        product_schemas = [schemas.ProductBase(**p) for p in raw_products]

        company_schema = schemas.CompanyCreate(
            **company_dict,
            products=product_schemas,
        )
        crud.create_company(db, company_schema)
        inserted += 1

    print(f"✅ Seed complete — inserted: {inserted}, skipped (duplicates): {skipped}")
