
# from pydantic import BaseModel, ConfigDict
# from datetime import datetime
# from typing import Optional


# class LeadCreate(BaseModel):
#     name: str
#     email: Optional[str] = None
#     phone: Optional[str] = None
#     company: Optional[str] = None
#     message: str


# class LeadResponse(BaseModel):
#     id: int
#     name: str
#     email: Optional[str] = None
#     phone: Optional[str] = None
#     company: Optional[str] = None
#     message: str
#     status: str
#     created_at: Optional[datetime] = None

#     model_config = ConfigDict(from_attributes=True)



from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


# Lead Schemas
class LeadCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    message: str


class LeadResponse(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    message: str
    status: str
    created_at: Optional[datetime] = None
    lead_score: Optional[int] = None
    priority: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# Settings Schemas
class SettingsUpdate(BaseModel):
    business_name: Optional[str] = None
    business_email: Optional[str] = None
    business_phone: Optional[str] = None
    company_description: Optional[str] = None

    notifications_enabled: Optional[bool] = None
    email_notifications: Optional[bool] = None
    whatsapp_notifications: Optional[bool] = None

    high_score_threshold: Optional[int] = Field(
        default=None, ge=0, le=100
    )
    medium_score_threshold: Optional[int] = Field(
        default=None, ge=0, le=100
    )


class SettingsResponse(BaseModel):
    id: int
    business_name: str
    business_email: Optional[str] = None
    business_phone: Optional[str] = None
    company_description: Optional[str] = None

    notifications_enabled: bool
    email_notifications: bool
    whatsapp_notifications: bool

    high_score_threshold: int
    medium_score_threshold: int

    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
