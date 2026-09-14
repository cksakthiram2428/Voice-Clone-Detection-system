from typing import Dict, Any, List

class ContextAnalyzer:
    """
    Context-Aware Sensitive Intent and Impersonation Risk Analyzer.
    Analyzes conversation transcripts for high-risk financial, credential, or urgency vectors.
    """
    
    SENSITIVE_TRIGGERS = [
        ("transfer", 0.35),
        ("wire", 0.40),
        ("₹", 0.30),
        ("rupees", 0.30),
        ("dollars", 0.30),
        ("$", 0.30),
        ("otp", 0.45),
        ("password", 0.45),
        ("passcode", 0.40),
        ("mfa", 0.40),
        ("bypass", 0.35),
        ("immediately", 0.25),
        ("urgent", 0.25),
        ("right now", 0.20),
        ("offshore", 0.30),
        ("bank account", 0.25),
        ("emergency", 0.25),
        ("10,00,000", 0.50),
        ("routing number", 0.35),
    ]
    
    def analyze(self, text: str) -> Dict[str, Any]:
        if not text:
            return {
                "contextual_risk": 0.15,
                "detected_triggers": [],
                "risk_category": "ROUTINE",
                "alert_message": "No sensitive requests identified."
            }
            
        lower_text = text.lower()
        matched = []
        accumulated_risk = 0.10
        
        for trigger, weight in self.SENSITIVE_TRIGGERS:
            if trigger in lower_text:
                matched.append(trigger)
                accumulated_risk += weight
                
        contextual_risk = min(0.98, accumulated_risk)
        
        if contextual_risk >= 0.70:
            category = "HIGH"
            message = "HIGH RISK DETECTED: Verify caller before approving this transaction."
        elif contextual_risk >= 0.40:
            category = "MEDIUM"
            message = "ELEVATED CONTEXT: Financial or operational query requiring analyst attention."
        else:
            category = "LOW"
            message = "Routine conversational flow detected."
            
        return {
            "contextual_risk": round(contextual_risk, 3),
            "detected_triggers": matched,
            "risk_category": category,
            "alert_message": message
        }
