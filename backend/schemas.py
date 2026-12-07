from pydantic import BaseModel, ConfigDict, field_validator
from typing import Optional, List
from datetime import datetime
from constants import INDIA_STATES_AND_DISTRICTS

# Auth Schemas
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    email: str
    new_password: str

class GoogleSyncRequest(BaseModel):
    email: str
    name: Optional[str] = "Google User"
    sub: Optional[str] = None

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: str
    role: str
    is_profile_completed: bool = False
    created_at: Optional[datetime] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Student Profile Schema
class StudentProfileSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    age: int = 19
    gender: str = "Male"
    state: str = "Karnataka"
    district: str = "Bengaluru Urban"
    education_level: str = "Undergraduate"
    course: str = "Engineering"
    branch: str = "Computer Science"
    year: str = "2nd Year"
    category: str = "General"
    family_income: float = 250000.0
    percentage: float = 80.0
    disability: bool = False
    sports: bool = False
    single_parent: bool = False
    defence_family: bool = False
    rural_background: bool = False
    other_conditions: Optional[str] = None
    is_completed: bool = False

    @field_validator('state')
    @classmethod
    def validate_state(cls, v: str) -> str:
        if v == "":
            return v
        if v not in INDIA_STATES_AND_DISTRICTS:
            raise ValueError(f"Invalid state: {v}. Must be one of the 28 Indian States.")
        return v

    @field_validator('district')
    @classmethod
    def validate_district(cls, v: str, info) -> str:
        if v == "":
            return v
        # Retrieve the validated state from the values parsed so far
        state = info.data.get('state')
        if state and state in INDIA_STATES_AND_DISTRICTS:
            valid_districts = INDIA_STATES_AND_DISTRICTS[state]
            if v not in valid_districts:
                raise ValueError(f"Invalid district: {v} is not a district of {state}.")
        return v

# Scholarship Schema
class ScholarshipBase(BaseModel):
    name: str
    provider: str
    provider_type: str
    category: str = "General"
    description: str
    benefit: str
    education_level: str = "Any"
    course: str = "Any"
    state: str = "All India"
    gender_requirement: str = "Any"
    category_requirement: str = "All"
    minimum_age: int = 0
    maximum_age: int = 100
    maximum_income: float = 0.0
    minimum_marks: float = 0.0
    disability_required: bool = False
    sports_required: bool = False
    single_parent_required: bool = False
    defence_required: bool = False
    rural_required: bool = False
    other_conditions: Optional[str] = None
    required_documents: str
    application_start: str
    application_deadline: str
    official_url: str
    contact: Optional[str] = None
    status: str = "active"

    @field_validator('state')
    @classmethod
    def validate_scholarship_state(cls, v: str) -> str:
        if v != "All India" and v not in INDIA_STATES_AND_DISTRICTS:
            raise ValueError(f"Invalid state: {v}. Must be 'All India' or one of the 28 Indian States.")
        return v

class ScholarshipCreate(ScholarshipBase):
    pass

class ScholarshipResponse(ScholarshipBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

# Eligibility Check Result Output Schema
class EligibilityItem(BaseModel):
    scholarship: ScholarshipResponse
    is_eligible: bool
    failed_reasons: List[str]

class EligibilityCheckResponse(BaseModel):
    eligible: List[EligibilityItem]
    not_eligible: List[EligibilityItem]
    total_checked: int
    eligible_count: int
    not_eligible_count: int

# Admin Dashboard Stats
class AdminStatsResponse(BaseModel):
    total_scholarships: int
    active_scholarships: int
    expired_scholarships: int
    total_students: int
    total_eligibility_checks: int
