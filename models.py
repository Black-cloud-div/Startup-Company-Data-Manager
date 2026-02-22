"""
SQLAlchemy ORM models for Company and Product entities.
"""
from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class Company(Base):
    """Represents a startup company."""
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False, index=True)
    tagline = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    industry = Column(String(255), nullable=True)
    founded_year = Column(Integer, nullable=True)
    employee_count = Column(Integer, nullable=True)
    headquarters = Column(String(255), nullable=True)
    website_url = Column(String(500), nullable=True)

    # One-to-many relationship with products
    products = relationship("Product", back_populates="company", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Company(id={self.id}, name='{self.name}', industry='{self.industry}')>"


class Product(Base):
    """Represents a product offered by a startup company."""
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    target_audience = Column(String(500), nullable=True)
    key_features = Column(Text, nullable=True)
    pricing_model = Column(String(255), nullable=True)

    # Foreign key linking to the parent company
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    company = relationship("Company", back_populates="products")

    def __repr__(self):
        return f"<Product(id={self.id}, name='{self.name}', company_id={self.company_id})>"
