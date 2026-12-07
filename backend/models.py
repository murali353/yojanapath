import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True) # UUID or string ID
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=True) # Optional if authenticated via Supabase Auth
    role = Column(String, default="student") # "student" or "admin"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    eligibility_results = relationship("EligibilityResult", back_populates="user", cascade="all, delete-orphan")
    saved_scholarships = relationship("SavedScholarship", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    
    age = Column(Integer, default=19)
    gender = Column(String, default="Any") # Male, Female, Transgender, Other
    state = Column(String, default="Karnataka")
    district = Column(String, default="Bengaluru")
    education_level = Column(String, default="Undergraduate") # School, Undergraduate, Postgraduate, PhD, Diploma
    course = Column(String, default="Engineering") # Engineering, Medical, Science, Arts, Commerce, Management, etc.
    branch = Column(String, default="Computer Science")
    year = Column(String, default="2nd Year")
    category = Column(String, default="General") # General, OBC, SC, ST, EWS
    family_income = Column(Float, default=250000.0) # Annual family income in INR
    percentage = Column(Float, default=80.0) # Percentage or CGPA converted to %

    # Special conditions
    disability = Column(Boolean, default=False)
    sports = Column(Boolean, default=False)
    single_parent = Column(Boolean, default=False)
    defence_family = Column(Boolean, default=False)
    rural_background = Column(Boolean, default=False)
    other_conditions = Column(Text, nullable=True)

    # Profile completion status
    is_completed = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="profile")


class Scholarship(Base):
    __tablename__ = "scholarships"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False, index=True)
    provider = Column(String, nullable=False) # e.g. Ministry of Education, Tata Trust, HDFC Bank, etc.
    provider_type = Column(String, nullable=False) # Government, State Government, Corporate/CSR, Bank, NGO, Foundation, College/University
    category = Column(String, default="General") # General, Merit-Based, Need-Based, Women, Disability, Sports, Community-Specific
    description = Column(Text, nullable=False)
    benefit = Column(String, nullable=False) # e.g. "Up to ₹50,000 per year"
    
    # Rules & Eligibility Criteria
    education_level = Column(String, default="Any") # Any, School, Undergraduate, Postgraduate, PhD, Diploma
    course = Column(String, default="Any") # Any, Engineering, Medical, Science, Arts, Commerce, Management
    state = Column(String, default="All India") # All India or specific state name
    gender_requirement = Column(String, default="Any") # Any, Female, Male, Transgender
    category_requirement = Column(String, default="All") # All, SC, ST, OBC, EWS, General
    
    minimum_age = Column(Integer, default=0)
    maximum_age = Column(Integer, default=100)
    maximum_income = Column(Float, default=0.0) # 0.0 means no income cap
    minimum_marks = Column(Float, default=0.0) # Minimum percentage/CGPA required
    
    # Special conditions required
    disability_required = Column(Boolean, default=False)
    sports_required = Column(Boolean, default=False)
    single_parent_required = Column(Boolean, default=False)
    defence_required = Column(Boolean, default=False)
    rural_required = Column(Boolean, default=False)
    other_conditions = Column(Text, nullable=True)

    # Details
    required_documents = Column(Text, nullable=False)
    application_start = Column(String, nullable=False)
    application_deadline = Column(String, nullable=False)
    official_url = Column(String, nullable=False)
    contact = Column(String, nullable=True)
    status = Column(String, default="active") # active or inactive
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)


class EligibilityResult(Base):
    __tablename__ = "eligibility_results"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    scholarship_id = Column(Integer, ForeignKey("scholarships.id"), nullable=False)
    status = Column(String, nullable=False) # "eligible" or "not_eligible"
    reason = Column(Text, nullable=True) # Failure reasons as JSON array or text
    checked_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="eligibility_results")
    scholarship = relationship("Scholarship")


class SavedScholarship(Base):
    __tablename__ = "saved_scholarships"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    scholarship_id = Column(Integer, ForeignKey("scholarships.id"), nullable=False)
    saved_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="saved_scholarships")
    scholarship = relationship("Scholarship")
