from fastapi import APIRouter
from typing import Dict, Any, List
from ..schemas.schemas import DashboardStatsSchema

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("", response_model=DashboardStatsSchema)
async def get_dashboard_metrics():
    return {
        "total_calls_analyzed": 1428,
        "high_risk_calls": 86,
        "synthetic_voices_detected": 54,
        "avg_risk_score": 42,
        "recent_trend": [
            {"day": "Mon", "total": 180, "flagged": 8, "synthetic": 5},
            {"day": "Tue", "total": 210, "flagged": 12, "synthetic": 9},
            {"day": "Wed", "total": 195, "flagged": 7, "synthetic": 4},
            {"day": "Thu", "total": 240, "flagged": 16, "synthetic": 11},
            {"day": "Fri", "total": 220, "flagged": 14, "synthetic": 8},
            {"day": "Sat", "total": 170, "flagged": 11, "synthetic": 7},
            {"day": "Sun", "total": 213, "flagged": 18, "synthetic": 10}
        ],
        "detection_distribution": {
            "low_risk": 1142,
            "medium_risk": 200,
            "high_risk": 58,
            "critical_risk": 28
        },
        "recent_calls": [
            {
                "case_id": "VX-2026-00941",
                "date": "Today, 09:41 AM",
                "duration": "00:48",
                "risk_score": 91,
                "status": "CRITICAL",
                "main_indicator": "Spectral & Pitch Anomaly",
                "claimed_identity": "CEO Vikram Malhotra",
                "action": "Blocked"
            },
            {
                "case_id": "VX-2026-00940",
                "date": "Today, 09:12 AM",
                "duration": "01:24",
                "risk_score": 18,
                "status": "SAFE",
                "main_indicator": "Natural Human Cadence",
                "claimed_identity": "Priya Sharma (Retail)",
                "action": "Verified"
            },
            {
                "case_id": "VX-2026-00939",
                "date": "Today, 08:35 AM",
                "duration": "00:36",
                "risk_score": 87,
                "status": "HIGH",
                "main_indicator": "Vocoder Glitch & OTP Request",
                "claimed_identity": "IT Helpdesk Support",
                "action": "Flagged"
            },
            {
                "case_id": "VX-2026-00938",
                "date": "Yesterday, 17:50 PM",
                "duration": "02:10",
                "risk_score": 24,
                "status": "SAFE",
                "main_indicator": "Authentic Formants",
                "claimed_identity": "Ananya Roy",
                "action": "Verified"
            },
            {
                "case_id": "VX-2026-00937",
                "date": "Yesterday, 16:15 PM",
                "duration": "00:45",
                "risk_score": 79,
                "status": "HIGH",
                "main_indicator": "Phase Discontinuity",
                "claimed_identity": "Regional Branch Director",
                "action": "Escalated"
            }
        ]
    }
