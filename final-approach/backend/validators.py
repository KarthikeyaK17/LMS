import re

VALID_BUSINESS_TYPES = {
    "SaaS", "E-commerce", "Healthcare", "Finance", "Real Estate",
    "Education", "Marketing Agency", "Manufacturing", "Consulting", "Other"
}

VALID_STATUSES = {"New", "Contacted", "Closed"}


def validate_lead(data: dict) -> dict:
    errors = {}

    name = data.get("name", "").strip()
    if not name:
        errors["name"] = "Name is required."
    elif len(name) < 2:
        errors["name"] = "Name must be at least 2 characters."
    elif len(name) > 120:
        errors["name"] = "Name must be under 120 characters."

    email = data.get("email", "").strip()
    if not email:
        errors["email"] = "Email address is required."
    elif not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        errors["email"] = "Please enter a valid email address."
    elif len(email) > 254:
        errors["email"] = "Email address is too long."

    phone = data.get("phone", "").strip()
    if phone and not re.match(r"^[\d\s\+\-\(\)\.]{7,20}$", phone):
        errors["phone"] = "Phone number format is invalid."

    biz = data.get("business_type", "").strip()
    if not biz:
        errors["business_type"] = "Business type is required."
    elif biz not in VALID_BUSINESS_TYPES:
        errors["business_type"] = f"Invalid business type."

    message = data.get("message", "").strip()
    if not message:
        errors["message"] = "Inquiry message is required."
    elif len(message) < 10:
        errors["message"] = "Message must be at least 10 characters."
    elif len(message) > 2000:
        errors["message"] = "Message must be under 2000 characters."

    return errors


def sanitize_string(s: str, max_len: int = 500) -> str:
    return s.strip()[:max_len] if s else ""
