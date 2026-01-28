"""
Pydantic schemas for API request/response validation
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
from enum import Enum


# Enums for validation
class InspectionTypeEnum(str, Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class OverallStatusEnum(str, Enum):
    SAFE = "safe"
    OUT_OF_SERVICE = "out_of_service"


class ItemStatusEnum(str, Enum):
    OK = "ok"
    NEEDS_ATTENTION = "needs_attention"
    NA = "na"


# Equipment Schemas
class EquipmentBase(BaseModel):
    equipment_id: str = Field(..., description="Unique ID like TH-001")
    equipment_type: str = Field(..., description="telehandler, forklift, etc.")
    make: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    capacity_lbs: Optional[int] = None
    is_active: bool = True


class EquipmentCreate(EquipmentBase):
    pass


class EquipmentUpdate(BaseModel):
    equipment_id: Optional[str] = None
    equipment_type: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    capacity_lbs: Optional[int] = None
    is_active: Optional[bool] = None


class Equipment(EquipmentBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Inspection Item Schemas
class InspectionItemBase(BaseModel):
    category: str
    item_name: str
    status: ItemStatusEnum
    comments: Optional[str] = None


class InspectionItemCreate(InspectionItemBase):
    pass


class InspectionItem(InspectionItemBase):
    id: int
    inspection_id: int

    class Config:
        from_attributes = True


# Inspection Schemas
class InspectionBase(BaseModel):
    equipment_id: int
    inspection_type: InspectionTypeEnum
    inspection_date: date
    inspector_name: str
    hour_meter_reading: Optional[int] = None
    overall_status: OverallStatusEnum
    general_comments: Optional[str] = None


class InspectionCreate(InspectionBase):
    items: List[InspectionItemCreate]


class Inspection(InspectionBase):
    id: int
    created_at: datetime
    items: List[InspectionItem] = []

    class Config:
        from_attributes = True


class InspectionWithEquipment(Inspection):
    equipment: Equipment

    class Config:
        from_attributes = True


# List Response Schemas
class EquipmentListResponse(BaseModel):
    equipment: List[Equipment]
    total: int


class InspectionListResponse(BaseModel):
    inspections: List[InspectionWithEquipment]
    total: int
