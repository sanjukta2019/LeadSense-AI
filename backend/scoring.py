
def calculate_lead_score(analysis: dict) -> dict:
    score = 0
    breakdown = {}
    explanations = []

    # Safely retrieve Gemini analysis fields
    intent = str(analysis.get("intent", "Low")).strip().title()
    urgency = str(analysis.get("urgency", "Low")).strip().title()
    timeline = str(
        analysis.get("timeline", "Not specified")
    ).strip().lower()
    budget = str(
        analysis.get("budget", "Not specified")
    ).strip()
    clarity = str(
        analysis.get("requirement_clarity", "Low")
    ).strip().title()

    # 1. Purchase intent: 30 points
    intent_points = {
        "High": 30,
        "Medium": 20,
        "Low": 5
    }

    points = intent_points.get(intent, 0)
    breakdown["purchase_intent"] = points
    score += points

    explanations.append(
        f"Purchase intent is {intent}: {points}/30 points."
    )

    # 2. Urgency: 25 points
    urgency_points = {
        "High": 25,
        "Medium": 15,
        "Low": 5
    }

    points = urgency_points.get(urgency, 0)
    breakdown["urgency"] = points
    score += points

    explanations.append(
        f"Customer urgency is {urgency}: {points}/25 points."
    )

    # 3. Timeline: 20 points
    if timeline and timeline != "not specified":
        if any(word in timeline for word in [
            "today", "tomorrow", "immediately",
            "urgent", "days", "this week"
        ]):
            points = 20
        elif any(word in timeline for word in [
            "month", "weeks"
        ]):
            points = 12
        else:
            points = 5
    else:
        points = 0

    breakdown["timeline"] = points
    score += points

    explanations.append(
        f"Timeline '{timeline}': {points}/20 points."
    )

    # 4. Budget readiness: 15 points
    if budget and budget.lower() != "not specified":
        points = 15
    else:
        points = 0

    breakdown["budget_readiness"] = points
    score += points

    explanations.append(
        f"Budget information: {points}/15 points."
    )

    # 5. Requirement clarity: 10 points
    clarity_points = {
        "High": 10,
        "Medium": 6,
        "Low": 2
    }

    points = clarity_points.get(clarity, 0)
    breakdown["requirement_clarity"] = points
    score += points

    explanations.append(
        f"Requirement clarity is {clarity}: {points}/10 points."
    )

    # Priority classification
    if score >= 75:
        category = "High"
        recommendation = (
            "Contact the customer immediately. "
            "Prepare a quotation and arrange a sales call."
        )

    elif score >= 45:
        category = "Medium"
        recommendation = (
            "Follow up with the customer soon. "
            "Clarify requirements, budget and purchase timeline."
        )

    else:
        category = "Low"
        recommendation = (
            "Add the customer to a nurturing sequence. "
            "Share relevant product information and check "
            "their purchasing interest later."
        )

    return {
        "score": score,
        "category": category,
        "breakdown": breakdown,
        "explanation": explanations,
        "recommended_action": recommendation
    }
