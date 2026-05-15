import json
import os

import anthropic
from dotenv import load_dotenv

load_dotenv()

api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
client = anthropic.Anthropic(api_key=api_key) if api_key else None

SYSTEM_PROMPT = """You are an expert lead management assistant for LeadManagement System (LMS), a premium B2B lead management platform.
Your job is to analyse business leads and produce concise, high-quality intelligence.
Always respond with valid JSON only - no markdown fences, no preamble."""

USER_PROMPT_TEMPLATE = """Analyse this business lead and return a JSON object with exactly these four fields:

{{
  "summary": "2-3 sentence summary of the lead and their core business need (plain text)",
  "priority": "High | Medium | Low",
  "priority_reason": "One sentence explaining the priority rating",
  "followup": "A warm, professional follow-up email. Subject line first, blank line, then the body. Address the person by first name. Keep it under 120 words."
}}

Lead details:
- Name: {name}
- Email: {email}
- Business Type: {business_type}
- Inquiry: {message}

Respond ONLY with the JSON object."""


def generate_ai_content(lead: dict) -> dict:
    try:
        if client is None:
            return _fallback_content(lead)

        prompt = USER_PROMPT_TEMPLATE.format(
            name=lead["name"],
            email=lead["email"],
            business_type=lead["business_type"],
            message=lead["message"],
        )

        message = client.messages.create(
            model=os.environ.get("ANTHROPIC_MODEL", "claude-opus-4-5"),
            max_tokens=800,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": prompt}],
        )

        raw = message.content[0].text.strip()
        raw = raw.replace("```json", "").replace("```", "").strip()
        parsed = json.loads(raw)

        return {
            "summary": parsed.get("summary", ""),
            "priority": parsed.get("priority", "Medium"),
            "reason": parsed.get("priority_reason", ""),
            "followup": parsed.get("followup", _fallback_email(lead)),
        }

    except Exception as e:
        print(f"[AI Service] Error: {e} - using fallback templates")
        return _fallback_content(lead)


def _fallback_email(lead: dict) -> str:
    first = lead["name"].split()[0]
    return (
        f"Subject: Following up on your inquiry, {first}\n\n"
        f"Hi {first},\n\n"
        f"Thank you for reaching out to LeadManagement System (LMS). We received your inquiry "
        f"regarding your {lead['business_type']} business and are excited to learn more.\n\n"
        f"I'd love to schedule a brief 20-minute call to explore how we can help. "
        f"Would you be available this week?\n\n"
        f"Looking forward to connecting.\n\n"
        f"Warm regards,\n"
        f"The LeadManagement System (LMS) Team"
    )


def _fallback_content(lead: dict) -> dict:
    message = lead.get("message", "")
    msg_preview = message[:80] + "..." if len(message) > 80 else message
    priority, reason = _score_priority(lead)
    return {
        "summary": (
            f"{lead['name']} from the {lead['business_type']} sector submitted an inquiry: "
            f"\"{msg_preview}\" They appear to have a clear operational need. "
            f"Follow up promptly to understand scope and budget."
        ),
        "priority": priority,
        "reason": reason,
        "followup": _fallback_email(lead),
    }


def _score_priority(lead: dict) -> tuple[str, str]:
    text = f"{lead.get('business_type', '')} {lead.get('message', '')}".lower()
    high_signals = [
        "urgent", "immediately", "asap", "high volume", "growing fast",
        "500+", "1000+", "missing follow-ups", "automation", "pipeline",
        "sales team", "multiple", "integration", "budget approved",
    ]
    low_signals = [
        "just exploring", "curious", "maybe", "someday", "limited budget",
        "small project", "not urgent", "later",
    ]

    score = sum(2 for word in high_signals if word in text)
    score -= sum(2 for word in low_signals if word in text)

    if len(lead.get("message", "")) > 180:
        score += 1
    if lead.get("phone"):
        score += 1

    if score >= 3:
        return "High", "Fallback scoring found strong urgency, volume, or automation signals."
    if score <= -2:
        return "Low", "Fallback scoring found low-intent or exploratory language."
    return "Medium", "Fallback scoring found a qualified lead that needs normal review."
