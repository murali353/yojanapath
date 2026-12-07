import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, StudentProfile, Scholarship, EligibilityResult, SavedScholarship
from schemas import StudentProfileSchema, EligibilityCheckResponse, EligibilityItem, ScholarshipResponse
from auth import get_current_user
from eligibility_engine import evaluate_eligibility
from constants import INDIA_STATES_AND_DISTRICTS

router = APIRouter(prefix="/api/student", tags=["Student"])

@router.get("/profile", response_model=StudentProfileSchema)
def get_student_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        # Create uncompleted initial profile for new user with blank fields
        profile = StudentProfile(
            user_id=current_user.id,
            is_completed=False,
            age=0,
            gender="",
            state="",
            district="",
            education_level="",
            course="",
            branch="",
            year="",
            category="",
            family_income=0.0,
            percentage=0.0
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return StudentProfileSchema.model_validate(profile)

@router.put("/profile", response_model=StudentProfileSchema)
def update_student_profile(payload: StudentProfileSchema, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not payload.state or payload.state not in INDIA_STATES_AND_DISTRICTS:
        raise HTTPException(status_code=422, detail="Please select a valid State of Domicile.")
    if not payload.district or payload.district not in INDIA_STATES_AND_DISTRICTS[payload.state]:
        raise HTTPException(status_code=422, detail=f"Please select a valid District for {payload.state}.")
    if not payload.age or payload.age <= 0:
        raise HTTPException(status_code=422, detail="Please enter a valid age.")
    if not payload.gender or not payload.category or not payload.education_level or not payload.course:
        raise HTTPException(status_code=422, detail="Please fill all required demographic and academic fields.")

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
    
    # Update fields
    for field, value in payload.model_dump().items():
        setattr(profile, field, value)
    
    # Mark profile as completed and saved by the student
    profile.is_completed = True
    
    db.commit()
    db.refresh(profile)
    return StudentProfileSchema.model_validate(profile)

@router.post("/check-eligibility", response_model=EligibilityCheckResponse)
def check_eligibility(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile or not profile.is_completed:
        raise HTTPException(
            status_code=400,
            detail="Please complete and save your student profile before checking eligibility."
        )

    scholarships = db.query(Scholarship).filter(Scholarship.status == "active").all()
    
    eligible_items = []
    not_eligible_items = []

    for sch in scholarships:
        is_eligible, failed_reasons = evaluate_eligibility(profile, sch)
        
        item = EligibilityItem(
            scholarship=ScholarshipResponse.model_validate(sch),
            is_eligible=is_eligible,
            failed_reasons=failed_reasons
        )
        
        if is_eligible:
            eligible_items.append(item)
        else:
            not_eligible_items.append(item)

        # Log result in audit log table
        audit_entry = EligibilityResult(
            user_id=current_user.id,
            scholarship_id=sch.id,
            status="eligible" if is_eligible else "not_eligible",
            reason=json.dumps(failed_reasons)
        )
        db.add(audit_entry)

    db.commit()

    return EligibilityCheckResponse(
        eligible=eligible_items,
        not_eligible=not_eligible_items,
        total_checked=len(scholarships),
        eligible_count=len(eligible_items),
        not_eligible_count=len(not_eligible_items)
    )

@router.post("/saved/{scholarship_id}")
def save_scholarship(scholarship_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(SavedScholarship).filter(
        SavedScholarship.user_id == current_user.id,
        SavedScholarship.scholarship_id == scholarship_id
    ).first()
    if existing:
        return {"message": "Scholarship already saved."}

    saved = SavedScholarship(user_id=current_user.id, scholarship_id=scholarship_id)
    db.add(saved)
    db.commit()
    return {"message": "Scholarship bookmarked successfully."}

@router.delete("/saved/{scholarship_id}")
def unsave_scholarship(scholarship_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(SavedScholarship).filter(
        SavedScholarship.user_id == current_user.id,
        SavedScholarship.scholarship_id == scholarship_id
    ).first()
    if existing:
        db.delete(existing)
        db.commit()
    return {"message": "Scholarship bookmark removed."}

@router.get("/saved")
def get_saved_scholarships(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    saved_records = db.query(SavedScholarship).filter(SavedScholarship.user_id == current_user.id).all()
    results = []
    for rec in saved_records:
        sch = db.query(Scholarship).filter(Scholarship.id == rec.scholarship_id).first()
        if sch:
            results.append(ScholarshipResponse.model_validate(sch))
    return results

@router.get("/deadline-alerts")
def get_deadline_alerts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    today = datetime.now().date()

    scholarship_map = {}

    if profile and profile.is_completed:
        all_active = db.query(Scholarship).filter(Scholarship.status == "active").all()
        for sch in all_active:
            is_eligible, _ = evaluate_eligibility(profile, sch)
            if is_eligible:
                scholarship_map[sch.id] = (sch, "eligible")

    # Also check saved bookmarks
    saved_records = db.query(SavedScholarship).filter(SavedScholarship.user_id == current_user.id).all()
    for rec in saved_records:
        sch = db.query(Scholarship).filter(Scholarship.id == rec.scholarship_id).first()
        if sch and sch.status == "active":
            source = "both" if sch.id in scholarship_map else "saved"
            scholarship_map[sch.id] = (sch, source)

    alerts = []
    for sch_id, (sch, source) in scholarship_map.items():
        try:
            deadline = datetime.strptime(sch.application_deadline, "%Y-%m-%d").date()
            diff_days = (deadline - today).days
            if 0 <= diff_days <= 15:
                urgency = "critical" if diff_days <= 5 else "warning"
                alerts.append({
                    "scholarship_id": sch.id,
                    "name": sch.name,
                    "provider": sch.provider,
                    "benefit": sch.benefit,
                    "deadline": sch.application_deadline,
                    "days_remaining": diff_days,
                    "urgency": urgency,
                    "source": source,
                    "official_url": sch.official_url,
                    "message": f"Closes in {diff_days} {'day' if diff_days == 1 else 'days'} ({deadline.strftime('%b %d, %Y')})!"
                })
        except Exception:
            continue

    # Sort alerts so most urgent (fewest days left) are at top
    alerts.sort(key=lambda a: a["days_remaining"])

    return {
        "alerts": alerts,
        "total_alerts": len(alerts),
        "critical_count": sum(1 for a in alerts if a["urgency"] == "critical")
    }
