import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, Scholarship, EligibilityResult
from schemas import ScholarshipCreate, ScholarshipResponse, AdminStatsResponse
from auth import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/stats", response_model=AdminStatsResponse)
def get_admin_stats(admin_user: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    total_scholarships = db.query(Scholarship).count()
    active_scholarships = db.query(Scholarship).filter(Scholarship.status == "active").count()
    expired_scholarships = total_scholarships - active_scholarships
    total_students = db.query(User).filter(User.role == "student").count()
    total_eligibility_checks = db.query(EligibilityResult).count()

    return AdminStatsResponse(
        total_scholarships=total_scholarships,
        active_scholarships=active_scholarships,
        expired_scholarships=expired_scholarships,
        total_students=total_students,
        total_eligibility_checks=total_eligibility_checks
    )

@router.post("/scholarships", response_model=ScholarshipResponse)
def create_scholarship(payload: ScholarshipCreate, admin_user: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    sch = Scholarship(**payload.model_dump())
    db.add(sch)
    db.commit()
    db.refresh(sch)
    return ScholarshipResponse.model_validate(sch)

@router.put("/scholarships/{scholarship_id}", response_model=ScholarshipResponse)
def update_scholarship(scholarship_id: int, payload: ScholarshipCreate, admin_user: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    sch = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not sch:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
    
    for key, val in payload.model_dump().items():
        setattr(sch, key, val)
    
    sch.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(sch)
    return ScholarshipResponse.model_validate(sch)

@router.patch("/scholarships/{scholarship_id}/status", response_model=ScholarshipResponse)
def toggle_scholarship_status(scholarship_id: int, status: str, admin_user: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    sch = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not sch:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
    
    sch.status = "active" if status.lower() == "active" else "inactive"
    sch.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(sch)
    return ScholarshipResponse.model_validate(sch)

@router.delete("/scholarships/{scholarship_id}")
def delete_scholarship(scholarship_id: int, admin_user: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    sch = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not sch:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
    
    db.delete(sch)
    db.commit()
    return {"message": "Scholarship deleted successfully."}
