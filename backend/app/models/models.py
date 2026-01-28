"""
SQLAlchemy models for equipment inspections
"""
from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from app.database import Base


class InspectionType(enum.Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class InspectionStatus(enum.Enum):
    SAFE = "safe"
    OUT_OF_SERVICE = "out_of_service"


class ItemStatus(enum.Enum):
    OK = "ok"
    NEEDS_ATTENTION = "needs_attention"
    NA = "na"


class Equipment(Base):
    """Equipment being inspected (telehandlers, forklifts, etc.)"""
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(String(50), unique=True, nullable=False)  # e.g., "TH-001"
    equipment_type = Column(String(50), nullable=False)  # telehandler, forklift, etc.
    make = Column(String(100))
    model = Column(String(100))
    serial_number = Column(String(100))
    capacity_lbs = Column(Integer)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    inspections = relationship("Inspection", back_populates="equipment")


class Inspection(Base):
    """Individual inspection record"""
    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, ForeignKey("equipment.id"), nullable=False)
    inspection_type = Column(String(20), nullable=False)  # daily, weekly, monthly
    inspection_date = Column(Date, nullable=False)
    inspector_name = Column(String(100), nullable=False)
    hour_meter_reading = Column(Integer)
    overall_status = Column(String(20), nullable=False)  # safe, out_of_service
    general_comments = Column(Text)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    equipment = relationship("Equipment", back_populates="inspections")
    items = relationship("InspectionItem", back_populates="inspection", cascade="all, delete-orphan")


class InspectionItem(Base):
    """Individual checklist item within an inspection"""
    __tablename__ = "inspection_items"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(Integer, ForeignKey("inspections.id"), nullable=False)
    category = Column(String(100), nullable=False)  # e.g., "Pre-Start Visual", "Operator Compartment"
    item_name = Column(String(200), nullable=False)  # e.g., "Check for leaks"
    status = Column(String(20), nullable=False)  # ok, needs_attention, na
    comments = Column(Text)

    # Relationships
    inspection = relationship("Inspection", back_populates="items")
