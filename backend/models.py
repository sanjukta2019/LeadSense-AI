
# from sqlalchemy import Column, Integer, String, Text, DateTime
# from sqlalchemy.sql import func

# from database import Base


# class Lead(Base):
#     __tablename__ = "leads"

#     id = Column(Integer, primary_key=True, index=True)
#     name = Column(String(150), nullable=False)
#     email = Column(String(150), nullable=True)
#     phone = Column(String(20), nullable=True)
#     company = Column(String(150), nullable=True)
#     message = Column(Text, nullable=False)

#     status = Column(String(30), default="New")

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )



from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean
from sqlalchemy.sql import func

from database import Base


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=True)
    phone = Column(String(20), nullable=True)
    company = Column(String(150), nullable=True)
    message = Column(Text, nullable=False)

    # AI Analytics fields
    lead_score = Column(Integer, nullable=True)
    priority = Column(String(20), nullable=True)


    status = Column(String(30), default="New")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# Application Settings
class AppSettings(Base):
    __tablename__ = "app_settings"

    id = Column(Integer, primary_key=True, index=True, default=1)

    business_name = Column(String(150), default="LeadSense AI")
    business_email = Column(String(150), nullable=True)
    business_phone = Column(String(20), nullable=True)
    company_description = Column(Text, nullable=True)

    notifications_enabled = Column(Boolean, default=True)
    email_notifications = Column(Boolean, default=True)
    whatsapp_notifications = Column(Boolean, default=False)

    high_score_threshold = Column(Integer, default=70)
    medium_score_threshold = Column(Integer, default=40)

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
