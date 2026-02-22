# 🚀 Startup Company Data Manager

A **production-ready** full-stack application for managing startup company data — powered by a **FastAPI** backend, **React** frontend, **SQLite** database, and **Anthropic Claude AI** for data generation.

---

## 📁 Project Structure

```
10companies/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── config.py           # App settings & env vars
│   │   ├── routers/
│   │   │   ├── companies.py        # Company CRUD endpoints
│   │   │   └── products.py         # Product CRUD endpoints
│   │   ├── services/
│   │   │   ├── claude_generator.py # AI data generation script
│   │   │   └── data_loader.py      # DB seeder from JSON
│   │   ├── __init__.py
│   │   ├── crud.py                 # Database operations
│   │   ├── database.py             # SQLAlchemy engine & session
│   │   ├── main.py                 # FastAPI app entry point
│   │   ├── models.py               # ORM models (Company, Product)
│   │   ├── schemas.py              # Pydantic schemas
│   │   └── startup_data.json       # Pre-generated seed data
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CompanyList.jsx     # Paginated company grid
│   │   │   ├── CompanyForm.jsx     # Create/edit company modal
│   │   │   ├── ProductList.jsx     # Product cards grid
│   │   │   └── ProductForm.jsx     # Create/edit product modal
│   │   ├── pages/
│   │   │   ├── Companies.jsx       # Companies route page
│   │   │   ├── CompanyDetail.jsx   # Company detail + products
│   │   │   └── Products.jsx        # Global products route page
│   │   ├── services/
│   │   │   └── api.js              # Axios API client
│   │   ├── App.jsx                 # Root: Router + Navbar + Toast
│   │   ├── index.css               # Full design system
│   │   └── main.jsx                # React entry point
│   ├── Dockerfile
│   ├── nginx.conf                  # Nginx config with API proxy
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .env.example                    # Environment variable template
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## 🛠 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Python 3.11, FastAPI, Uvicorn       |
| Database   | SQLite (via SQLAlchemy ORM)         |
| Validation | Pydantic v2                         |
| AI         | Anthropic Claude 3.5 Sonnet         |
| Frontend   | React 18, Vite, React Router v7     |
| HTTP       | Axios                               |
| Container  | Docker, Docker Compose, Nginx       |

---

## ⚡ Quick Start — Local (Without Docker)

### Prerequisites
- Python 3.10+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/) (only needed for AI generation)

### 1. Clone and configure environment

```bash
cd 10companies

# Copy the env template
cp .env.example .env

# Edit .env and add your Anthropic API key
notepad .env   # Windows
```

### 2. Backend setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be live at **http://localhost:8000**  
Interactive docs at **http://localhost:8000/docs**

### 3. Frontend setup

In a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be live at **http://localhost:3000**

---

## 🤖 AI Data Generation

The backend ships with `startup_data.json` (pre-seeded with 10 companies). To regenerate with Claude AI:

```bash
cd backend
# Activate your venv first, then:
python -m app.services.claude_generator
```

This will:
1. Connect to the Claude API
2. Generate **10 companies** across **5 industries** (2 per industry)
3. Each company gets **3–4 products**
4. Show progress: `Generating company 1/10...`
5. Implement **3 retry attempts** on failures
6. Save output to `backend/app/startup_data.json`

The app auto-seeds the database from this JSON file on every startup (idempotent — skips duplicates).

---

## 🐳 Running with Docker

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Steps

```bash
# 1. Create your .env file
cp .env.example .env
# Edit .env with your ANTHROPIC_API_KEY

# 2. Build and start all services
docker-compose up --build

# 3. Stop services
docker-compose down

# 4. Rebuild after code changes
docker-compose up --build --force-recreate
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:3000      |
| Backend  | http://localhost:8000      |
| API Docs | http://localhost:8000/docs |

---

## 🔐 Environment Variables

| Variable            | Required | Default                      | Description                        |
|---------------------|----------|------------------------------|------------------------------------|
| `ANTHROPIC_API_KEY` | Yes*     | —                            | Claude API key (* for AI generation only) |
| `DATABASE_URL`      | No       | `sqlite:///./startup_data.db`| SQLAlchemy connection string        |
| `DEBUG`             | No       | `false`                      | Enable debug mode                  |

---

## 📡 API Documentation

The full interactive Swagger UI is available at `http://localhost:8000/docs`.

### Companies

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| GET    | `/api/v1/companies`   | List companies (paginated)     |
| GET    | `/api/v1/companies/{id}` | Get company by ID           |
| POST   | `/api/v1/companies`   | Create new company             |
| PUT    | `/api/v1/companies/{id}` | Update company              |
| DELETE | `/api/v1/companies/{id}` | Delete company + products   |

**Query params for GET `/companies`:** `page` (default: 1), `page_size` (default: 10, max: 100)

**POST `/companies` body example:**
```json
{
  "name": "TechCorp",
  "tagline": "Building tomorrow",
  "description": "A SaaS startup...",
  "industry": "AI & SaaS",
  "founded_year": 2022,
  "employee_count": 30,
  "headquarters": "Austin, USA",
  "website_url": "https://techcorp.io",
  "products": []
}
```

### Products

| Method | Endpoint                | Description              |
|--------|-------------------------|--------------------------|
| GET    | `/api/v1/products`      | List all products        |
| GET    | `/api/v1/products/{id}` | Get product by ID        |
| POST   | `/api/v1/products`      | Create new product       |
| PUT    | `/api/v1/products/{id}` | Update product           |
| DELETE | `/api/v1/products/{id}` | Delete product           |

**Query params for GET `/products`:** `company_id` (filter by company), `skip`, `limit`

**POST `/products` body example:**
```json
{
  "name": "SmartDashboard",
  "description": "Real-time analytics platform...",
  "target_audience": "Data analysts",
  "key_features": "Live charts, Export to CSV, Team sharing",
  "pricing_model": "Subscription",
  "company_id": 1
}
```

---

## 🗄 Data Model

### Company
| Field           | Type    | Notes                    |
|-----------------|---------|--------------------------|
| id              | int     | Primary key              |
| name            | string  | Unique                   |
| tagline         | string  | Optional                 |
| description     | text    | Optional                 |
| industry        | string  | Optional                 |
| founded_year    | int     | Optional                 |
| employee_count  | int     | Optional                 |
| headquarters    | string  | Optional                 |
| website_url     | string  | Optional                 |
| products        | list    | One-to-many relationship |

### Product
| Field           | Type    | Notes                    |
|-----------------|---------|--------------------------|
| id              | int     | Primary key              |
| name            | string  | Required                 |
| description     | text    | Optional                 |
| target_audience | string  | Optional                 |
| key_features    | text    | Optional                 |
| pricing_model   | string  | Optional                 |
| company_id      | int     | Foreign key → Company    |

---

## 🐛 Common Errors & Fixes

### `ANTHROPIC_API_KEY is not set`
**Fix:** Create a `.env` file from `.env.example` and add your key.

### `Connection refused at localhost:8000`
**Fix:** Make sure the backend is running (`uvicorn app.main:app --reload`).

### `409 Conflict — A company named '...' already exists`
**Fix:** The duplicate check prevents re-inserting the same company. Use PUT to update instead.

### Docker build fails on `npm install`
**Fix:** Make sure Docker Desktop is running and has sufficient resources (4GB+ RAM recommended).

### Frontend shows blank page after Docker build
**Fix:** The nginx `try_files` directive handles React Router. Make sure `nginx.conf` exists and was copied during build.

### SQLite database is empty after restart (Docker)
**Fix:** The `db_data` Docker volume persists the database. If removed (`docker-compose down -v`), the JSON seed file re-populates it on next startup.

---

## 📄 License

MIT — feel free to use, modify, and distribute.
