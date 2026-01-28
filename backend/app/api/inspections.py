"""
Inspections API routes
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import Optional
from datetime import date, timedelta

from app.database import get_db
from app.models.models import (
    Inspection as InspectionModel,
    InspectionItem as InspectionItemModel,
    Equipment as EquipmentModel
)
from app.models.schemas import (
    Inspection,
    InspectionCreate,
    InspectionWithEquipment,
    InspectionListResponse
)

router = APIRouter()


@router.post("/inspections", response_model=Inspection)
def create_inspection(inspection: InspectionCreate, db: Session = Depends(get_db)):
    """Create new inspection with checklist items"""
    # Verify equipment exists
    equipment = db.query(EquipmentModel).filter(
        EquipmentModel.id == inspection.equipment_id
    ).first()
    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")
    
    # Create inspection (excluding items from the dict)
    inspection_data = inspection.model_dump(exclude={"items"})
    inspection_data["inspection_type"] = inspection_data["inspection_type"].value
    inspection_data["overall_status"] = inspection_data["overall_status"].value
    
    db_inspection = InspectionModel(**inspection_data)
    db.add(db_inspection)
    db.flush()  # Get the ID without committing
    
    # Create inspection items
    for item in inspection.items:
        item_data = item.model_dump()
        item_data["status"] = item_data["status"].value
        item_data["inspection_id"] = db_inspection.id
        db_item = InspectionItemModel(**item_data)
        db.add(db_item)
    
    db.commit()
    db.refresh(db_inspection)
    return db_inspection


@router.get("/inspections", response_model=InspectionListResponse)
def list_inspections(
    equipment_id: Optional[int] = None,
    inspection_type: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    inspector_name: Optional[str] = None,
    limit: int = Query(default=50, le=100),
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """List inspections with optional filters"""
    query = db.query(InspectionModel).options(
        joinedload(InspectionModel.equipment),
        joinedload(InspectionModel.items)
    )
    
    if equipment_id:
        query = query.filter(InspectionModel.equipment_id == equipment_id)
    if inspection_type:
        query = query.filter(InspectionModel.inspection_type == inspection_type)
    if start_date:
        query = query.filter(InspectionModel.inspection_date >= start_date)
    if end_date:
        query = query.filter(InspectionModel.inspection_date <= end_date)
    if inspector_name:
        query = query.filter(InspectionModel.inspector_name.ilike(f"%{inspector_name}%"))
    
    total = query.count()
    inspections = query.order_by(InspectionModel.inspection_date.desc()).offset(offset).limit(limit).all()
    
    return {"inspections": inspections, "total": total}


@router.get("/inspections/{inspection_id}", response_model=InspectionWithEquipment)
def get_inspection(inspection_id: int, db: Session = Depends(get_db)):
    """Get inspection by ID with all details"""
    inspection = db.query(InspectionModel).options(
        joinedload(InspectionModel.equipment),
        joinedload(InspectionModel.items)
    ).filter(InspectionModel.id == inspection_id).first()
    
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    return inspection


@router.delete("/inspections/{inspection_id}")
def delete_inspection(inspection_id: int, db: Session = Depends(get_db)):
    """Delete an inspection"""
    inspection = db.query(InspectionModel).filter(InspectionModel.id == inspection_id).first()
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    
    db.delete(inspection)
    db.commit()
    return {"message": "Inspection deleted"}


@router.get("/inspections/equipment/{equipment_id}/latest")
def get_latest_inspection(
    equipment_id: int,
    inspection_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get the most recent inspection for a piece of equipment"""
    query = db.query(InspectionModel).options(
        joinedload(InspectionModel.items)
    ).filter(InspectionModel.equipment_id == equipment_id)
    
    if inspection_type:
        query = query.filter(InspectionModel.inspection_type == inspection_type)
    
    inspection = query.order_by(InspectionModel.inspection_date.desc()).first()
    
    if not inspection:
        return {"message": "No inspections found", "inspection": None}
    return {"inspection": inspection}


@router.get("/inspections/due")
def get_due_inspections(db: Session = Depends(get_db)):
    """Get equipment that needs inspection based on schedule"""
    today = date.today()
    
    # Get all active equipment
    equipment_list = db.query(EquipmentModel).filter(EquipmentModel.is_active == True).all()
    
    due_inspections = []
    
    for equip in equipment_list:
        # Check daily inspection
        latest_daily = db.query(InspectionModel).filter(
            InspectionModel.equipment_id == equip.id,
            InspectionModel.inspection_type == "daily"
        ).order_by(InspectionModel.inspection_date.desc()).first()
        
        if not latest_daily or latest_daily.inspection_date < today:
            due_inspections.append({
                "equipment_id": equip.equipment_id,
                "equipment_type": equip.equipment_type,
                "inspection_type": "daily",
                "last_inspection": latest_daily.inspection_date.isoformat() if latest_daily else None,
                "status": "overdue" if latest_daily else "never_inspected"
            })
        
        # Check weekly inspection (due if > 7 days)
        latest_weekly = db.query(InspectionModel).filter(
            InspectionModel.equipment_id == equip.id,
            InspectionModel.inspection_type == "weekly"
        ).order_by(InspectionModel.inspection_date.desc()).first()
        
        if not latest_weekly or latest_weekly.inspection_date < (today - timedelta(days=7)):
            due_inspections.append({
                "equipment_id": equip.equipment_id,
                "equipment_type": equip.equipment_type,
                "inspection_type": "weekly",
                "last_inspection": latest_weekly.inspection_date.isoformat() if latest_weekly else None,
                "status": "overdue" if latest_weekly else "never_inspected"
            })
        
        # Check monthly inspection (due if > 30 days)
        latest_monthly = db.query(InspectionModel).filter(
            InspectionModel.equipment_id == equip.id,
            InspectionModel.inspection_type == "monthly"
        ).order_by(InspectionModel.inspection_date.desc()).first()
        
        if not latest_monthly or latest_monthly.inspection_date < (today - timedelta(days=30)):
            due_inspections.append({
                "equipment_id": equip.equipment_id,
                "equipment_type": equip.equipment_type,
                "inspection_type": "monthly",
                "last_inspection": latest_monthly.inspection_date.isoformat() if latest_monthly else None,
                "status": "overdue" if latest_monthly else "never_inspected"
            })
    
    return {"due_inspections": due_inspections, "total": len(due_inspections)}
