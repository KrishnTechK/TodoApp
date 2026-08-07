import random
from datetime import datetime, timedelta

OTP_EXPIRY_MINUTES = 5


def generate_otp() -> str:
    return str(random.randint(100000, 999999))


def get_otp_expiry():
    return datetime.utcnow() + timedelta(minutes=OTP_EXPIRY_MINUTES)


def is_otp_expired(expiry_time) -> bool:
    return expiry_time < datetime.utcnow()

def regenerate_otp():
    return generate_otp(), get_otp_expiry()

