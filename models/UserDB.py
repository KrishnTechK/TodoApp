from sqlalchemy import Column, String, Boolean, DateTime
from database.sql.database import Base
from utility.id_generator import generate_id

class UserDB(Base):
    __tablename__ = "users"

    id = Column(
        String(26),
        primary_key=True,
        default=generate_id
    )

    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    role = Column(String, nullable=False)

    password = Column(String, nullable=True)
    is_verified = Column(Boolean, default=False)

    otp = Column(String, nullable=True)
    otp_expiry = Column(DateTime, nullable=True)
