from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Scholarship
from schemas import ScholarshipResponse

router = APIRouter(prefix="/api/scholarships", tags=["Scholarships"])

@router.get("", response_model=List[ScholarshipResponse])
def search_scholarships(
    query: Optional[str] = Query(None, description="Keyword search in name, provider, description"),
    provider_type: Optional[str] = Query(None, description="Government, Corporate/CSR, Bank, NGO, etc."),
    education_level: Optional[str] = Query(None, description="School, Undergraduate, Postgraduate, etc."),
    course: Optional[str] = Query(None, description="Engineering, Medical, Science, etc."),
    state: Optional[str] = Query(None, description="State of domicile"),
    category: Optional[str] = Query(None, description="General, Merit-Based, Women, Disability, etc."),
    gender: Optional[str] = Query(None, description="Female, Male, Any"),
    max_income: Optional[float] = Query(None, description="Filter scholarships accepting income <= max_income"),
    min_marks: Optional[float] = Query(None, description="Filter scholarships with minimum marks required <= student score"),
    status: Optional[str] = Query("active", description="active or all"),
    db: Session = Depends(get_db)
):
    q = db.query(Scholarship)
    
    if status and status != "all":
        q = q.filter(Scholarship.status == status)

    if query:
        search_pattern = f"%{query.strip()}%"
        q = q.filter(
            (Scholarship.name.ilike(search_pattern)) |
            (Scholarship.provider.ilike(search_pattern)) |
            (Scholarship.description.ilike(search_pattern)) |
            (Scholarship.benefit.ilike(search_pattern))
        )

    if provider_type and provider_type != "All":
        q = q.filter(Scholarship.provider_type.ilike(f"%{provider_type}%"))

    if education_level and education_level != "Any":
        q = q.filter(
            (Scholarship.education_level == "Any") |
            (Scholarship.education_level.ilike(f"%{education_level}%"))
        )

    if course and course != "Any":
        q = q.filter(
            (Scholarship.course == "Any") |
            (Scholarship.course.ilike(f"%{course}%"))
        )

    if state and state != "All India":
        q = q.filter(
            (Scholarship.state == "All India") |
            (Scholarship.state.ilike(f"%{state}%"))
        )

    if category and category != "All":
        q = q.filter(
            (Scholarship.category == "General") |
            (Scholarship.category.ilike(f"%{category}%"))
        )

    if gender and gender != "Any":
        q = q.filter(
            (Scholarship.gender_requirement == "Any") |
            (Scholarship.gender_requirement.ilike(f"%{gender}%"))
        )

    if max_income is not None:
        # Include scholarships with 0 maximum income (no income bar) or maximum income >= max_income
        q = q.filter(
            (Scholarship.maximum_income == 0.0) |
            (Scholarship.maximum_income >= max_income)
        )

    if min_marks is not None:
        # Include scholarships where student's marks meet or exceed minimum requirements
        q = q.filter(Scholarship.minimum_marks <= min_marks)

    scholarships = q.order_by(Scholarship.created_at.desc()).all()
    return [ScholarshipResponse.model_validate(s) for s in scholarships]

@router.get("/{scholarship_id}", response_model=ScholarshipResponse)
def get_scholarship_details(scholarship_id: int, db: Session = Depends(get_db)):
    sch = db.query(Scholarship).filter(Scholarship.id == scholarship_id).first()
    if not sch:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
    return ScholarshipResponse.model_validate(sch)
