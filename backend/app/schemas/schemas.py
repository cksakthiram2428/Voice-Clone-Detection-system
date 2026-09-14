from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class LoginRequest(BaseModel):
    email: str
    password: str

class UserSchema(BaseModel):
    id: str
    email: str
    full_name: str
    role: str  # USER, ANALYST, ADMIN

class SuspiciousSegmentSchema(BaseModel):
    start: float
    end: float
    score: float
    dominant_indicator: str = "Spectral Anomaly"
    explanation: Optional[str] = None

class DetectionIndicatorsSchema(BaseModel):
    spectral: str = "HIGH"
    prosody: str = "MEDIUM"
    speaker: str = "LOW"
    temporal: str = "MEDIUM"
    synthetic_pattern: str = "HIGH"

class AnalysisResultSchema(BaseModel):
    case_id: str
    timestamp: float
    duration: float
    synthetic_probability: float
    spectral_anomaly: float
    prosodic_inconsistency: float
    speaker_inconsistency: float
    temporal_inconsistency: float
    contextual_risk: float
    risk_score: int
    risk_level: str
    status: str
    detected_indicators: DetectionIndicatorsSchema
    suspicious_segments: List[SuspiciousSegmentSchema]
    recommendation: str
    why_flagged: List[str]

class DashboardStatsSchema(BaseModel):
    total_calls_analyzed: int
    high_risk_calls: int
    synthetic_voices_detected: int
    avg_risk_score: int
    recent_trend: List[Dict[str, Any]]
    detection_distribution: Dict[str, int]
    recent_calls: List[Dict[str, Any]]

class AlertSchema(BaseModel):
    id: str
    case_id: str
    timestamp: str
    level: str
    title: str
    description: str
    risk_score: int
    status: str

class ForensicReportSchema(BaseModel):
    case_id: str
    report_id: str
    generated_at: str
    sha256_hash: str
    risk_score: int
    risk_level: str
    duration_seconds: float
    caller_claimed: str
    target_account: str
    findings_summary: str
    recommendations: List[str]
    model_breakdown: Dict[str, float]
    technical_evidence: List[Dict[str, Any]]
    compliance_disclaimer: str
