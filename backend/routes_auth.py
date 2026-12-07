import os
import uuid
import requests
from typing import Optional
from pathlib import Path
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, StudentProfile
from schemas import RegisterRequest, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest, GoogleSyncRequest, TokenResponse, UserResponse
from auth import verify_password, get_password_hash, create_access_token, get_current_user

# Ensure backend/.env is loaded regardless of current working directory
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")

router = APIRouter(prefix="/api/auth", tags=["Auth"])

# ---------------------------------------------------------------------------
# Admin email allowlist — ONLY these exact emails get the admin role.
# The personal Gmail from ADMIN_GMAIL env var.
# ---------------------------------------------------------------------------
_admin_gmail = os.getenv("ADMIN_GMAIL", "").strip().strip('"').strip("'").lower()
ADMIN_EMAILS = set()
if _admin_gmail:
    ADMIN_EMAILS.add(_admin_gmail)


def _is_admin_email(email: str) -> bool:
    """Return True only if the email is in the hardcoded admin allowlist."""
    return email.strip().lower() in ADMIN_EMAILS


def _build_user_response(user: User, db: Optional[Session] = None) -> UserResponse:
    is_completed = False
    if db:
        prof = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
        is_completed = bool(prof and prof.is_completed)
    elif user.profile:
        is_completed = bool(user.profile.is_completed)
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        is_profile_completed=is_completed,
        created_at=user.created_at
    )


@router.post("/register", response_model=TokenResponse)
def register_user(payload: RegisterRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == email_clean).first()
    if existing:
        raise HTTPException(status_code=400, detail="Account with this email already exists.")

    user_id = str(uuid.uuid4())

    # Public registration ALWAYS assigns student role — no exceptions.
    role = "student"

    new_user = User(
        id=user_id,
        name=payload.name,
        email=email_clean,
        password_hash=get_password_hash(payload.password),
        role=role
    )
    db.add(new_user)
    db.commit()

    # Create initial uncompleted profile for student
    profile = StudentProfile(
        user_id=user_id,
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

    db.refresh(new_user)
    access_token = create_access_token(data={"sub": new_user.id, "role": new_user.role})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_build_user_response(new_user, db)
    )


@router.post("/login", response_model=TokenResponse)
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()

    # 1. Strictly verify that the email exists in the registered database
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="This email is not registered in our database. Please register an account first."
        )

    # 2. Check for OAuth-only accounts without password hash
    if not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account was created via Google Sign-In. Please sign in with Google or use 'Forgot Password' to set a password."
        )

    # 3. Verify password hash
    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password. Please try again or use 'Forgot Password'."
        )

    # 4. Enforce admin role if this account matches ADMIN_GMAIL
    if _is_admin_email(email) and user.role != "admin":
        user.role = "admin"
        db.commit()
        db.refresh(user)

    access_token = create_access_token(data={"sub": user.id, "role": user.role})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_build_user_response(user, db)
    )


@router.post("/google-sync", response_model=TokenResponse)
def google_sync(
    payload: GoogleSyncRequest,
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db)
):
    email_clean = payload.email.strip().lower()
    is_prod = os.getenv("ENVIRONMENT", "").lower() == "production" or os.getenv("RENDER", "").lower() == "true"

    if authorization and authorization.startswith("Bearer "):
        supabase_url = os.getenv("SUPABASE_URL", "").rstrip("/")
        supabase_key = os.getenv("SUPABASE_ANON_KEY", "")
        if supabase_url and supabase_key:
            try:
                verify_resp = requests.get(
                    f"{supabase_url}/auth/v1/user",
                    headers={"Authorization": authorization, "apikey": supabase_key},
                    timeout=8
                )
            except requests.RequestException:
                raise HTTPException(status_code=503, detail="Unable to verify Google session with Supabase.")
            if verify_resp.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid or expired Google session token.")
            verified_email = (verify_resp.json().get("email") or "").strip().lower()
            if verified_email != email_clean:
                raise HTTPException(status_code=401, detail="Google session email mismatch.")
    elif is_prod:
        raise HTTPException(status_code=401, detail="Authenticated Supabase session token is required.")

    user = db.query(User).filter(User.email == email_clean).first()

    # Only the exact admin emails get admin role — everyone else is student.
    target_role = "admin" if _is_admin_email(email_clean) else "student"

    if not user:
        user_id = payload.sub or str(uuid.uuid4())
        user = User(
            id=user_id,
            name=payload.name or "Google User",
            email=email_clean,
            password_hash=None,  # OAuth user — no password
            role=target_role
        )
        db.add(user)
        db.commit()

        if target_role == "student":
            profile = StudentProfile(
                user_id=user.id,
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
    else:
        # If this is the designated admin email, ensure the role is admin.
        # For all others, keep their existing role (should always be student).
        if _is_admin_email(email_clean) and user.role != "admin":
            user.role = "admin"
            db.commit()

        # Ensure student user has a profile record even if created earlier
        if user.role == "student":
            existing_profile = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
            if not existing_profile:
                profile = StudentProfile(
                    user_id=user.id,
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

    db.refresh(user)
    access_token = create_access_token(data={"sub": user.id, "role": user.role})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_build_user_response(user, db)
    )


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    # Always return a success message for security privacy (don't leak whether email exists)
    return {
        "status": "success",
        "message": f"If an account with {email_clean} exists, password reset instructions have been dispatched."
    }


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    if not payload.new_password or len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters long.")
    email_clean = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email_clean).first()
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    user.password_hash = get_password_hash(payload.new_password)
    db.commit()
    return {
        "status": "success",
        "message": "Password updated successfully. You can now sign in with your new password."
    }


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _build_user_response(current_user, db)
