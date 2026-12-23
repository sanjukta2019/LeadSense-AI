
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import engine, Base, get_db
from models import Lead, AppSettings
from schemas import (
    LeadCreate,
    LeadResponse,
    SettingsUpdate,
    SettingsResponse
)
from ai_engine import analyze_lead, generate_follow_up
from scoring import calculate_lead_score


# Create database tables
Base.metadata.create_all(bind=engine)


from sqlalchemy import inspect, text

# Add Analytics columns to existing database
inspector = inspect(engine)
existing_columns = [
    column["name"]
    for column in inspector.get_columns("leads")
]

with engine.begin() as connection:

    if "lead_score" not in existing_columns:
        connection.execute(
            text("ALTER TABLE leads ADD COLUMN lead_score INTEGER")
        )

    if "priority" not in existing_columns:
        connection.execute(
            text("ALTER TABLE leads ADD COLUMN priority VARCHAR(20)")
        )

# Initialize FastAPI
app = FastAPI(
    title="LeadSense AI",
    description="AI-powered Lead Intelligence Platform",
    version="1.0.0"
)


# Allow React frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to LeadSense AI",
        "status": "Backend running"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


# Add a new lead
# @app.post("/api/leads", response_model=LeadResponse)
# def create_lead(
#     lead: LeadCreate,
#     db: Session = Depends(get_db)
# ):
#     new_lead = Lead(
#         name=lead.name,
#         email=lead.email,
#         phone=lead.phone,
#         company=lead.company,
#         message=lead.message
#     )

#     db.add(new_lead)
#     db.commit()
#     db.refresh(new_lead)

#     return new_lead

# Add a new lead with duplicate detection
@app.post("/api/leads", response_model=LeadResponse)
def create_lead(
    lead: LeadCreate,
    db: Session = Depends(get_db)
):

    # Normalize incoming contact details
    email = lead.email.strip().lower() if lead.email else ""
    phone = "".join(
        char for char in lead.phone if char.isdigit()
    ) if lead.phone else ""

    # Check existing leads
    existing_leads = db.query(Lead).all()

    for existing in existing_leads:

        existing_email = (
            existing.email.strip().lower()
            if existing.email else ""
        )

        existing_phone = "".join(
            char for char in existing.phone if char.isdigit()
        ) if existing.phone else ""

        # Check email duplication
        if email and existing_email == email:
            raise HTTPException(
                status_code=409,
                detail={
                    "message": "Duplicate lead detected: Email already exists.",
                    "existing_lead_id": existing.id
                }
            )

        # Check phone duplication
        if phone and existing_phone == phone:
            raise HTTPException(
                status_code=409,
                detail={
                    "message": "Duplicate lead detected: Phone number already exists.",
                    "existing_lead_id": existing.id
                }
            )

    # Create new lead if no duplicate exists
    new_lead = Lead(
        name=lead.name,
        email=lead.email,
        phone=lead.phone,
        company=lead.company,
        message=lead.message
    )

    db.add(new_lead)
    db.commit()
    db.refresh(new_lead)

    return new_lead




# Retrieve all leads
@app.get("/api/leads", response_model=list[LeadResponse])
def get_leads(db: Session = Depends(get_db)):
    return db.query(Lead).order_by(
        Lead.id.desc()
    ).all()


# Retrieve a specific lead
@app.get("/api/leads/{lead_id}", response_model=LeadResponse)
def get_lead(lead_id: int, db: Session = Depends(get_db)):

    lead = db.query(Lead).filter(
        Lead.id == lead_id
    ).first()

    if not lead:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return lead


@app.post("/api/leads/{lead_id}/analyze")
def analyze_customer_lead(
    lead_id: int,
    db: Session = Depends(get_db)
):
    lead = db.query(Lead).filter(
        Lead.id == lead_id
    ).first()

    if not lead:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    try:
        # Step 1: Get Gemini AI analysis
        analysis = analyze_lead(lead.message)

        # Step 2: Calculate lead score
        scoring_result = calculate_lead_score(analysis)

        # Step 3: Save AI score in database
        lead.lead_score = scoring_result["score"]
        lead.priority = scoring_result["category"]

        db.commit()
        db.refresh(lead)

        # Step 4: Return combined result
        return {
            "lead_id": lead.id,
            "customer_name": lead.name,
            "analysis": analysis,
            "score": lead.lead_score,
            "category": lead.priority,
            "score_breakdown": scoring_result["breakdown"],
            "score_explanation": scoring_result["explanation"],
            "recommended_action": scoring_result["recommended_action"]
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail=str(e)
        )



# Generate AI follow-up message
def create_follow_up_message(
    lead_id: int,
    channel: str,
    db: Session
):
    lead = db.query(Lead).filter(
        Lead.id == lead_id
    ).first()

    if not lead:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    try:
        # Get Gemini customer analysis
        analysis = analyze_lead(lead.message)

        # Calculate lead score
        scoring_result = calculate_lead_score(analysis)

        # Generate personalized follow-up
        message = generate_follow_up(
            customer_name=lead.name,
            analysis=analysis,
            score=scoring_result["score"],
            category=scoring_result["category"],
            channel=channel
        )

       
        return {
            "lead_id": lead.id,
            "customer_name": lead.name,
            "customer_email": lead.email,
            "whatsapp_number": lead.phone,
            "channel": channel,
            "lead_score": scoring_result["score"],
            "priority": scoring_result["category"],
            "follow_up_message": message
        }
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=str(e)
        )


# Generate professional email
@app.post("/api/leads/{lead_id}/follow-up/email")
def generate_email_follow_up(
    lead_id: int,
    db: Session = Depends(get_db)
):
    return create_follow_up_message(
        lead_id,
        "email",
        db
    )


# Generate WhatsApp message
@app.post("/api/leads/{lead_id}/follow-up/whatsapp")
def generate_whatsapp_follow_up(
    lead_id: int,
    db: Session = Depends(get_db)
):
    return create_follow_up_message(
        lead_id,
        "whatsapp",
        db
    )



# ==========================================
# SETTINGS BACKEND
# ==========================================

# Retrieve application settings
@app.get("/api/settings", response_model=SettingsResponse)
def get_settings(db: Session = Depends(get_db)):

    settings = db.query(AppSettings).first()

    # Create default settings if not available
    if not settings:
        settings = AppSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)

    return settings


# Update application settings
@app.put("/api/settings", response_model=SettingsResponse)
def update_settings(
    settings_data: SettingsUpdate,
    db: Session = Depends(get_db)
):

    settings = db.query(AppSettings).first()

    # Create default settings if not available
    if not settings:
        settings = AppSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)

    # Get only fields provided by frontend
    update_data = settings_data.model_dump(
        exclude_unset=True
    )

    # Validate scoring thresholds
    high_threshold = update_data.get(
        "high_score_threshold",
        settings.high_score_threshold
    )

    medium_threshold = update_data.get(
        "medium_score_threshold",
        settings.medium_score_threshold
    )

    if high_threshold <= medium_threshold:
        raise HTTPException(
            status_code=400,
            detail="High score threshold must be greater than medium score threshold."
        )

    # Update settings
    for key, value in update_data.items():
        setattr(settings, key, value)

    db.commit()
    db.refresh(settings)

    return settings

# ==========================================
# ANALYTICS BACKEND
# ==========================================

@app.get("/api/analytics/overview")
def get_analytics_overview(
    db: Session = Depends(get_db)
):

    # Total leads
    total_leads = db.query(
        func.count(Lead.id)
    ).scalar() or 0

    # AI priority distribution
    high_leads = db.query(Lead).filter(
        func.lower(Lead.priority) == "high"
    ).count()

    medium_leads = db.query(Lead).filter(
        func.lower(Lead.priority) == "medium"
    ).count()

    low_leads = db.query(Lead).filter(
        func.lower(Lead.priority) == "low"
    ).count()

    unscored_leads = db.query(Lead).filter(
        Lead.priority.is_(None)
    ).count()

    # Lead status distribution
    status_results = db.query(
        Lead.status,
        func.count(Lead.id)
    ).group_by(Lead.status).all()

    status_distribution = {
        status: count
        for status, count in status_results
    }

    # Conversion statistics
    converted_leads = db.query(Lead).filter(
        func.lower(Lead.status) == "converted"
    ).count()

    conversion_rate = (
        round((converted_leads / total_leads) * 100, 2)
        if total_leads > 0 else 0
    )

    # Leads with AI analysis
    ai_scored_leads = db.query(Lead).filter(
        Lead.lead_score.isnot(None)
    ).count()

    average_score = db.query(
        func.avg(Lead.lead_score)
    ).scalar()

    average_score = (
        round(average_score, 2)
        if average_score is not None else 0
    )

    # Monthly lead acquisition (SQLite)
    monthly_results = db.query(
        func.strftime("%Y-%m", Lead.created_at).label("month"),
        func.count(Lead.id).label("total")
    ).filter(
        Lead.created_at.isnot(None)
    ).group_by(
        func.strftime("%Y-%m", Lead.created_at)
    ).order_by(
        func.strftime("%Y-%m", Lead.created_at)
    ).all()

    monthly_leads = [
        {
            "month": month,
            "total": count
        }
        for month, count in monthly_results
    ]

    return {
        "total_leads": total_leads,

        "priority_distribution": {
            "high": high_leads,
            "medium": medium_leads,
            "low": low_leads,
            "unscored": unscored_leads
        },

        "status_distribution": status_distribution,

        "conversion": {
            "converted_leads": converted_leads,
            "conversion_rate": conversion_rate
        },

        "ai_performance": {
            "ai_scored_leads": ai_scored_leads,
            "average_lead_score": average_score
        },

        "monthly_leads": monthly_leads
    }
