"""
Pydantic schemas for request/response validation.
"""
from typing import List, Optional
from pydantic import BaseModel, HttpUrl, field_validator


# ─────────────────────────── Product Schemas ────────────────────────────── #

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    target_audience: Optional[str] = None
    key_features: Optional[str] = None
    pricing_model: Optional[str] = None


class ProductCreate(ProductBase):
    company_id: int


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    target_audience: Optional[str] = None
    key_features: Optional[str] = None
    pricing_model: Optional[str] = None
    company_id: Optional[int] = None


class ProductResponse(ProductBase):
    id: int
    company_id: int

    model_config = {"from_attributes": True}


# ─────────────────────────── Company Schemas ────────────────────────────── #

class CompanyBase(BaseModel):
    name: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    industry: Optional[str] = None
    founded_year: Optional[int] = None
    employee_count: Optional[int] = None
    headquarters: Optional[str] = None
    website_url: Optional[str] = None


class CompanyCreate(CompanyBase):
    products: Optional[List[ProductBase]] = []


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    industry: Optional[str] = None
    founded_year: Optional[int] = None
    employee_count: Optional[int] = None
    headquarters: Optional[str] = None
    website_url: Optional[str] = None


class CompanyResponse(CompanyBase):
    id: int
    products: List[ProductResponse] = []

    model_config = {"from_attributes": True}


# ─────────────────────── Pagination Schema ──────────────────────────────── #

class PaginatedCompanies(BaseModel):
    total: int
    page: int
    page_size: int
    items: List[CompanyResponse]
