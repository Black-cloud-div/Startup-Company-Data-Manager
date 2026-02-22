"""
CRUD operations for Company and Product models.
"""
from typing import List, Optional
from sqlalchemy.orm import Session

from app import models, schemas


# ──────────────────────────── Company CRUD ──────────────────────────────── #

def get_company(db: Session, company_id: int) -> Optional[models.Company]:
    """Retrieve a single company by its primary key."""
    return db.query(models.Company).filter(models.Company.id == company_id).first()


def get_company_by_name(db: Session, name: str) -> Optional[models.Company]:
    """Retrieve a company by its unique name (used for duplicate detection)."""
    return db.query(models.Company).filter(models.Company.name == name).first()


def get_companies(db: Session, skip: int = 0, limit: int = 10):
    """Return a paginated list of companies and the total count."""
    total = db.query(models.Company).count()
    items = db.query(models.Company).offset(skip).limit(limit).all()
    return total, items


def create_company(db: Session, company: schemas.CompanyCreate) -> models.Company:
    """Create a new company along with its embedded products."""
    db_company = models.Company(
        name=company.name,
        tagline=company.tagline,
        description=company.description,
        industry=company.industry,
        founded_year=company.founded_year,
        employee_count=company.employee_count,
        headquarters=company.headquarters,
        website_url=company.website_url,
    )
    db.add(db_company)
    db.flush()  # Flush to get the generated company ID before inserting products

    for product_data in (company.products or []):
        db_product = models.Product(
            name=product_data.name,
            description=product_data.description,
            target_audience=product_data.target_audience,
            key_features=product_data.key_features,
            pricing_model=product_data.pricing_model,
            company_id=db_company.id,
        )
        db.add(db_product)

    db.commit()
    db.refresh(db_company)
    return db_company


def update_company(
    db: Session, company_id: int, company_update: schemas.CompanyUpdate
) -> Optional[models.Company]:
    """Partially update a company's fields."""
    db_company = get_company(db, company_id)
    if not db_company:
        return None

    update_data = company_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_company, field, value)

    db.commit()
    db.refresh(db_company)
    return db_company


def delete_company(db: Session, company_id: int) -> bool:
    """Delete a company (and its products via cascade). Returns True on success."""
    db_company = get_company(db, company_id)
    if not db_company:
        return False
    db.delete(db_company)
    db.commit()
    return True


# ──────────────────────────── Product CRUD ──────────────────────────────── #

def get_product(db: Session, product_id: int) -> Optional[models.Product]:
    """Retrieve a single product by its primary key."""
    return db.query(models.Product).filter(models.Product.id == product_id).first()


def get_products(db: Session, skip: int = 0, limit: int = 50) -> List[models.Product]:
    """Return a list of products with optional pagination."""
    return db.query(models.Product).offset(skip).limit(limit).all()


def get_products_by_company(db: Session, company_id: int) -> List[models.Product]:
    """Return all products belonging to a specific company."""
    return (
        db.query(models.Product)
        .filter(models.Product.company_id == company_id)
        .all()
    )


def create_product(db: Session, product: schemas.ProductCreate) -> models.Product:
    """Create a new product linked to a company."""
    db_product = models.Product(
        name=product.name,
        description=product.description,
        target_audience=product.target_audience,
        key_features=product.key_features,
        pricing_model=product.pricing_model,
        company_id=product.company_id,
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def update_product(
    db: Session, product_id: int, product_update: schemas.ProductUpdate
) -> Optional[models.Product]:
    """Partially update a product's fields."""
    db_product = get_product(db, product_id)
    if not db_product:
        return None

    update_data = product_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_product, field, value)

    db.commit()
    db.refresh(db_product)
    return db_product


def delete_product(db: Session, product_id: int) -> bool:
    """Delete a product. Returns True on success."""
    db_product = get_product(db, product_id)
    if not db_product:
        return False
    db.delete(db_product)
    db.commit()
    return True
