from fastapi import APIRouter
from typing import List, Dict, Any
from ..schemas.schemas import AlertSchema

router = APIRouter(prefix="/alerts", tags=["Alerts"])

SYSTEM_ALERTS = [
    {
        "id": "ALT-001",
        "case_id": "VX-2026-00941",
        "timestamp": "10:14:22",
        "level": "CRITICAL",
        "title": "High-Confidence AI Voice Clone Flagged",
        "description": "Caller claiming CEO identity requested ₹10,00,000 urgent wire. Risk score breached threshold (91/100).",
        "risk_score": 91,
        "status": "DISPATCHED"
    },
    {
        "id": "ALT-002",
        "case_id": "VX-2026-00939",
        "timestamp": "08:35:10",
        "level": "HIGH",
        "title": "Helpdesk MFA Bypass Voice Clone",
        "description": "Suspicious request for password reset with synthetic vocoder tells. Risk score 87/100.",
        "risk_score": 87,
        "status": "ACKNOWLEDGED"
    },
    {
        "id": "ALT-003",
        "case_id": "VX-2026-00937",
        "timestamp": "Yesterday, 16:15",
        "level": "HIGH",
        "title": "Speaker Inconsistency Detected",
        "description": "Acoustic embedding shifted mid-call between caller and background audio.",
        "risk_score": 79,
        "status": "RESOLVED"
    }
]

@router.get("", response_model=List[AlertSchema])
async def get_alerts():
    return SYSTEM_ALERTS
