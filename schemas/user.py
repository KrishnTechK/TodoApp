from pydantic import BaseModel, EmailStr
from enum import Enum

class UserRole(str, Enum):
    admin = "admin"
    user = "user"


class AdminCreateUser(BaseModel):
    username: str
    email: EmailStr
    role: UserRole


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    confirm_password: str


class VerifyOtpRequest(BaseModel):
    otp: str


class LoginRequest(BaseModel):
    username: str
    password: str


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    old_password: str
    new_password: str
    confirm_new_password: str


class ForgotResetPasswordRequest(BaseModel):
    new_password: str
    confirm_new_password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordViaLinkRequest(BaseModel):
    new_password: str
    confirm_new_password: str