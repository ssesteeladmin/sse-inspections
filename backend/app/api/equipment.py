"""
Equipment API routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.models import Equipment as EquipmentModel
from app.models.schemas import (
    Equipment,
    EquipmentCreate,
    EquipmentUpdate,
    EquipmentListResponse
)

router = APIRouter()


@router.post("/equipment", response_model=Equipment)
def create_equipment(equipment: EquipmentCreate, db: Session = Depends(get_db)):
    """Create new equipment"""
    # Check for duplicate equipment_id
    existing = db.query(EquipmentModel).filter(
        EquipmentModel.equipment_id == equipment.equipment_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Equipment ID already exists")
    
    db_equipment = EquipmentModel(**equipment.model_dump())
    db.add(db_equipment)
    db.commit()
    db.refresh(db_equipment)
    return db_equipment


@router.get("/equipment", response_model=EquipmentListResponse)
def list_equipment(
    is_active: Optional[bool] = None,
    equipment_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List all equipment with optional filters"""
    query = db.query(EquipmentModel)
    
    if is_active is not None:
        query = query.filter(EquipmentModel.is_active == is_active)
    if equipment_type:
        query = query.filter(EquipmentModel.equipment_type == equipment_type)
    
    equipment = query.order_by(EquipmentModel.equipment_id).all()
    return {"equipment": equipment, "total": len(equipment)}


@router.get("/equipment/{equipment_id}", response_model=Equipment)
def get_equipment(equipment_id: int, db: Session = Depends(get_db)):
    """Get equipment by ID"""
    equipment = db.query(EquipmentModel).filter(EquipmentModel.id == equipment_id).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    return equipment


@router.put("/equipment/{equipment_id}", response_model=Equipment)
def update_equipment(
    equipment_id: int,
    equipment_update: EquipmentUpdate,
    db: Session = Depends(get_db)
):
    """Update equipment"""
    equipment = db.query(EquipmentModel).filter(EquipmentModel.id == equipment_id).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    
    update_data = equipment_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(equipment, field, value)
    
    db.commit()
    db.refresh(equipment)
    return equipment


@router.delete("/equipment/{equipment_id}")
def delete_equipment(equipment_id: int, db: Session = Depends(get_db)):
    """Delete equipment (soft delete by setting is_active=False)"""
    equipment = db.query(EquipmentModel).filter(EquipmentModel.id == equipment_id).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    
    equipment.is_active = False
    db.commit()
    return {"message": "Equipment deactivated"}
