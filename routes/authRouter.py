from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import EmailStr
from database.sql.database import get_db
from decorators.admin_logger import api_logger
from models.UserDB import UserDB

from schemas.user import (
    AdminCreateUser,
    RegisterRequest,
    VerifyOtpRequest,
    LoginRequest,
    ResetPasswordRequest,
    ForgotPasswordRequest,
    ResetPasswordViaLinkRequest
)
from services.otp_service import (
    generate_otp,
    get_otp_expiry,
    is_otp_expired,
    regenerate_otp
)
from services.email_service import send_email
from core.authentication import (
    hash_password,
    verify_password,
    create_access_token
)
from utility.auth_utils import get_current_user, get_current_user_optional


# Auth router configuration
router = APIRouter(prefix="/auth", tags=["Auth"])


# Admin creates a new user
# First admin can be created without authentication
# After that, only authenticated admins are allowed
@router.post("/admin/create-user")
@api_logger
async def admin_create_user(
    request: Request,
    data: AdminCreateUser,
    db: AsyncSession = Depends(get_db),
    current_user: UserDB | None = Depends(get_current_user_optional)
):
    # Check if any admin already exists in the system
    result = await db.execute(
        select(UserDB.id).where(UserDB.role == "admin").limit(1)
    )
    admin_exists = result.scalar_one_or_none()

    # If admin exists, authentication is required
    if admin_exists:
        if not current_user:
            raise HTTPException(status_code=401, detail="Authentication required")

        if current_user.role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required")

    # Prevent creating a user with duplicate email
    result = await db.execute(
        select(UserDB.id).where(UserDB.email == data.email)
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="User already exists")

    # Create a new user record
    user = UserDB(
        username=data.username,
        email=data.email,
        role=data.role.value,
        is_verified=False
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return {
        "message": "User added successfully",
        "api_type": "ADMIN_CREATE_USER",
        "data": {
            "username": user.username,
            "email": user.email,
            "user_id": user.id
        }
    }


# User registration and OTP generation
@router.post("/register")
@api_logger
async def register_user(
    data: RegisterRequest,
    db: AsyncSession = Depends(get_db)
):
    # Validate password confirmation
    if data.password != data.confirm_password:
        raise HTTPException(400, "Passwords do not match")

    # Check if user was pre-created by admin
    result = await db.execute(
        select(UserDB).where(UserDB.email == data.email)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(403, "User not registered by admin")

    if user.password:
        raise HTTPException(400, "User already registered")

    # Generate OTP and update user credentials
    otp = generate_otp()
    user.password = hash_password(data.password)
    user.otp = otp
    user.otp_expiry = get_otp_expiry()
    user.is_verified = False

    await db.commit()

    # Send OTP to user email
    send_email(
        to=user.email,
        subject="Verify your account",
        body=f"Your OTP is {otp}. Valid for 5 minutes."
    )

    return {
        "message": "OTP sent to email",
        "api_type": "register",
        "data": {
            "username": user.username,
            "email_id": user.email,
            "sql_id": user.id
        }
    }


# OTP verification endpoint
@router.post("/verify-otp")
@api_logger
async def verify_otp(
    request: Request,
    data: VerifyOtpRequest,
    db: AsyncSession = Depends(get_db)
):
    # Find user by OTP
    result = await db.execute(
        select(UserDB).where(UserDB.otp == data.otp)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    if is_otp_expired(user.otp_expiry):
        raise HTTPException(status_code=400, detail="OTP expired")

    # Mark user as verified
    user.is_verified = True
    user.otp = None
    user.otp_expiry = None

    await db.commit()

    # Generate access token
    token = create_access_token({"sub": user.username})

    return {
        "access_token": token,
        "token_type": "bearer",
        "message": "OTP verified successfully",
        "api_type": "verify_otp",
        "data": {
            "username": user.username,
            "email_id": user.email,
            "sql_id": user.id
        }
    }


# User login endpoint
@router.post("/login")
@api_logger
async def login(
    request: Request,
    data: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    # Fetch user by username
    result = await db.execute(
        select(UserDB).where(UserDB.username == data.username)
    )
    user = result.scalar_one_or_none()

    # Validate credentials
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(401, "Invalid credentials")

    if not user.is_verified:
        raise HTTPException(403, "User not verified")

    # Generate JWT token
    token = create_access_token({"sub": user.username})

    return {
        "access_token": token,
        "token_type": "bearer",
        "message": "Login successful",
        "api_type": "login",
        "data": {
            "username": user.username,
            "email_id": user.email,
            "sql_id": user.id
        }
    }


# Resend OTP to unverified user
@router.post("/resend-otp")
@api_logger
async def resend_otp(
    email: EmailStr,
    db: AsyncSession = Depends(get_db)
):
    # Fetch user by email
    result = await db.execute(
        select(UserDB).where(UserDB.email == email)
    )
    user = result.scalar_one_or_none()

    if not user or user.is_verified:
        raise HTTPException(400, "OTP resend not allowed")

    # Regenerate OTP
    otp, expiry = regenerate_otp()
    user.otp = otp
    user.otp_expiry = expiry

    await db.commit()

    send_email(
        to=user.email,
        subject="Resend OTP",
        body=f"Your OTP is {otp}. Valid for 5 minutes."
    )

    return {
        "message": "OTP resent",
        "api_type": "RESEND_OTP",
        "data": {
            "username": user.username,
            "email": user.email
        }
    }


# Reset password using old password
@router.post("/reset-password")
@api_logger
async def reset_password(
    request: Request,
    data: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
    current_user: UserDB = Depends(get_current_user)
):
    # Validate new password confirmation
    if data.new_password != data.confirm_new_password:
        raise HTTPException(400, "Passwords do not match")

    # Verify user credentials
    result = await db.execute(
        select(UserDB).where(UserDB.email == data.email)
    )
    user = result.scalar_one_or_none()

    if not user or not verify_password(data.old_password, user.password):
        raise HTTPException(401, "Invalid credentials")

    # Update password
    user.password = hash_password(data.new_password)
    await db.commit()

    return {
        "message": "Password reset successful",
        "api_type": "RESET_PASSWORD",
        "data": {
            "username": user.username,
            "email": user.email
        }
    }


# Forgot password flow
@router.post("/forgot-password")
@api_logger
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db)
):
    # Fetch user by email
    result = await db.execute(
        select(UserDB).where(UserDB.email == data.email)
    )
    user = result.scalar_one_or_none()

    if not user:
        return {"message": "If email exists, reset link sent"}

    # Generate reset link
    reset_link = f"http://127.0.0.1:8000/reset_pswd/{user.id}"

    send_email(
        to=user.email,
        subject="Reset your password",
        body=f"Reset link: {reset_link}"
    )

    return {
        "message": "Reset password link sent to email",
        "api_type": "forgott_password",
        "data": {
            "username": user.username,
            "email_id": user.email,
            "sql_id": user.id
        }
    }


# Reset password using public link
@router.post("/reset_pswd/{id}")
@api_logger
async def reset_password_via_link(
    id: str,
    data: ResetPasswordViaLinkRequest,
    db: AsyncSession = Depends(get_db)
):
    # Validate password confirmation
    if data.new_password != data.confirm_new_password:
        raise HTTPException(400, "Passwords do not match")

    # Fetch user by id
    result = await db.execute(
        select(UserDB).where(UserDB.id == id)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(404, "Invalid or expired reset link")

    # Update password and verify user
    user.password = hash_password(data.new_password)
    user.is_verified = True

    await db.commit()

    return {
        "message": "Password reset successful",
        "api_type": "reset_pswd",
        "data": {
            "username": user.username,
            "email_id": user.email,
            "sql_id": user.id
        }
    }
