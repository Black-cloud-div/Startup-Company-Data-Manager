"""
Companies router — CRUD endpoints for Company resources.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/companies", tags=["Companies"])


@router.get("", response_model=schemas.PaginatedCompanies)
def list_companies(
    page: int = Query(1, ge=1, description="Page number (1-indexed)"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db),
):
    """List all companies with pagination."""
    skip = (page - 1) * page_size
    total, items = crud.get_companies(db, skip=skip, limit=page_size)
    return schemas.PaginatedCompanies(
        total=total,
        page=page,
        page_size=page_size,
        items=items,
    )


@router.get("/{company_id}", response_model=schemas.CompanyResponse)
def get_company(company_id: int, db: Session = Depends(get_db)):
    """Retrieve a single company by ID."""
    company = crud.get_company(db, company_id)
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")
    return company


@router.post("", response_model=schemas.CompanyResponse, status_code=status.HTTP_201_CREATED)
def create_company(company: schemas.CompanyCreate, db: Session = Depends(get_db)):
    """Create a new company. Optionally include products in the request body."""
    existing = crud.get_company_by_name(db, company.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A company named '{company.name}' already exists.",
        )
    return crud.create_company(db, company)


@router.put("/{company_id}", response_model=schemas.CompanyResponse)
def update_company(
    company_id: int,
    company_update: schemas.CompanyUpdate,
    db: Session = Depends(get_db),
):
    """Partially update an existing company's fields."""
    updated = crud.update_company(db, company_id, company_update)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")
    return updated


@router.delete("/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_company(company_id: int, db: Session = Depends(get_db)):
    """Delete a company and all its products."""
    success = crud.delete_company(db, company_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")
