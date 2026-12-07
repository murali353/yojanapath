from typing import List, Tuple
from models import StudentProfile, Scholarship

def evaluate_eligibility(profile: StudentProfile, scholarship: Scholarship) -> Tuple[bool, List[str]]:
    """
    Rule-Based Eligibility Engine.
    Evaluates a student's profile attributes against the scholarship rules stored in the database.
    
    Returns:
        (is_eligible: bool, failed_reasons: List[str])
    """
    failed_reasons: List[str] = []

    # 1. Scholarship Active Status
    if scholarship.status and scholarship.status.lower() != "active":
        failed_reasons.append("This scholarship is currently inactive or expired.")
        return False, failed_reasons

    # 2. Education Level Check
    if scholarship.education_level and scholarship.education_level != "Any":
        req_level = scholarship.education_level.strip().lower()
        stu_level = (profile.education_level or "").strip().lower()
        if req_level != stu_level and req_level not in stu_level and stu_level not in req_level:
            failed_reasons.append(
                f"Your education level is '{profile.education_level}', but this scholarship is specified for '{scholarship.education_level}' students."
            )

    # 3. Course / Specialization Check
    if scholarship.course and scholarship.course != "Any":
        req_course = scholarship.course.strip().lower()
        stu_course = (profile.course or "").strip().lower()
        if req_course != stu_course and req_course not in stu_course and stu_course not in req_course:
            failed_reasons.append(
                f"Your course is '{profile.course}', whereas this scholarship is intended for '{scholarship.course}' discipline."
            )

    # 4. State / Domicile Requirement
    if scholarship.state and scholarship.state != "All India":
        req_state = scholarship.state.strip().lower()
        stu_state = (profile.state or "").strip().lower()
        if req_state != stu_state:
            failed_reasons.append(
                f"Your state of domicile is '{profile.state}', but this scholarship is strictly restricted to residents of '{scholarship.state}'."
            )

    # 5. Gender Requirement
    if scholarship.gender_requirement and scholarship.gender_requirement != "Any":
        req_gender = scholarship.gender_requirement.strip().lower()
        stu_gender = (profile.gender or "").strip().lower()
        if req_gender != stu_gender:
            failed_reasons.append(
                f"Your gender is '{profile.gender}', while this scholarship is exclusively reserved for '{scholarship.gender_requirement}' applicants."
            )

    # 6. Caste / Social Category Requirement
    if scholarship.category_requirement and scholarship.category_requirement != "All":
        req_cat = scholarship.category_requirement.strip().lower()
        stu_cat = (profile.category or "").strip().lower()
        if req_cat != stu_cat:
            failed_reasons.append(
                f"Your category is '{profile.category}', whereas this scholarship requires '{scholarship.category_requirement}' category."
            )

    # 7. Age Range Limits
    if scholarship.minimum_age and scholarship.minimum_age > 0:
        if (profile.age or 0) < scholarship.minimum_age:
            failed_reasons.append(
                f"Your age is {profile.age} years, but the minimum age requirement for this scholarship is {scholarship.minimum_age} years."
            )

    if scholarship.maximum_age and scholarship.maximum_age > 0 and scholarship.maximum_age < 100:
        if (profile.age or 0) > scholarship.maximum_age:
            failed_reasons.append(
                f"Your age is {profile.age} years, which exceeds the maximum allowable age limit of {scholarship.maximum_age} years."
            )

    # 8. Annual Family Income Ceiling
    stu_income = float(profile.family_income or 0)

    # Special accurate statutory rule for Karnataka SSP (Post-Matric Scholarship):
    # Under Govt. of Karnataka Social Welfare & Backward Classes Welfare Dept:
    # - SC / ST / Cat-1 students: Income ceiling is up to ₹2,50,000 (2.5 Lakh).
    # - General Merit (GM) & OBC (Cat-2A, 2B, 3A, 3B, EWS): Income ceiling is strictly ₹1,00,000 (1 Lakh).
    is_karnataka_ssp = "karnataka" in (scholarship.name or "").lower() and "ssp" in (scholarship.name or "").lower()
    if is_karnataka_ssp:
        stu_cat = (profile.category or "General").lower()
        is_sc_st_cat1 = any(c in stu_cat for c in ["sc", "st", "cat-1", "cat 1", "category-1", "category 1"])
        
        if is_sc_st_cat1:
            ssp_cap = 250000.0
            cat_label = "SC / ST / Cat-1"
        else:
            ssp_cap = 100000.0
            cat_label = "General / OBC (Category 2A, 2B, 3A, 3B, GM)"
            
        if stu_income > ssp_cap:
            failed_reasons.append(
                f"Under Karnataka SSP rules, students belonging to {cat_label} must have an annual family income of ₹{ssp_cap:,.0f} or below. Your annual family income of ₹{stu_income:,.0f} exceeds this ceiling."
            )
    elif scholarship.maximum_income and scholarship.maximum_income > 0:
        max_income = float(scholarship.maximum_income)
        if stu_income > max_income:
            failed_reasons.append(
                f"Your annual family income is ₹{stu_income:,.0f}, while the maximum income requirement is ₹{max_income:,.0f}."
            )

    # 9. Minimum Academic Marks / CGPA Percentage
    if scholarship.minimum_marks and scholarship.minimum_marks > 0:
        stu_marks = float(profile.percentage or 0)
        min_marks = float(scholarship.minimum_marks)
        if stu_marks < min_marks:
            failed_reasons.append(
                f"Your academic score is {stu_marks}%, which is lower than the minimum required score of {min_marks}%."
            )

    # 10. Special Conditions (Disability, Sports, Single Parent, Defence, Rural)
    if scholarship.disability_required and not profile.disability:
        failed_reasons.append("This scholarship requires the applicant to be a Person with Disability (PwD).")

    if scholarship.sports_required and not profile.sports:
        failed_reasons.append("This scholarship requires state or national level sports achievement credentials.")

    if scholarship.single_parent_required and not profile.single_parent:
        failed_reasons.append("This scholarship is exclusively reserved for students raised by a single parent.")

    if scholarship.defence_required and not profile.defence_family:
        failed_reasons.append("This scholarship is reserved for wards of Defence or Armed Forces personnel.")

    if scholarship.rural_required and not profile.rural_background:
        failed_reasons.append("This scholarship is restricted to students hailing from a rural school/background.")

    is_eligible = len(failed_reasons) == 0
    return is_eligible, failed_reasons
