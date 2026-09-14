import numpy as np
from typing import Dict, Any, List
from .spectrogram_cnn import SpectrogramCNN
from .wav2vec_model import Wav2Vec2Model
from .prosody_model import ProsodyModel
from .speaker_consistency import SpeakerConsistencyModel
from .context_analyzer import ContextAnalyzer

class FusionLayer:
    """
    VoxShield Multi-Model AI Ensemble Fusion & Risk Engine.
    Combines spectral, deep speech, prosody, speaker continuity, and contextual semantics.
    """
    def __init__(self):
        self.spectrogram_cnn = SpectrogramCNN()
        self.wav2vec_model = Wav2Vec2Model()
        self.prosody_model = ProsodyModel()
        self.speaker_model = SpeakerConsistencyModel()
        self.context_analyzer = ContextAnalyzer()
        
    def process_segment(self, signal: np.ndarray, sample_rate: int = 16000, context_text: str = "") -> Dict[str, Any]:
        cnn_res = self.spectrogram_cnn.predict(signal, sample_rate)
        w2v_res = self.wav2vec_model.predict(signal, sample_rate)
        prosody_res = self.prosody_model.predict(signal, sample_rate)
        speaker_res = self.speaker_model.predict(signal, sample_rate)
        ctx_res = self.context_analyzer.analyze(context_text)
        
        spectral_score = cnn_res["synthetic_probability"]
        deepfake_score = w2v_res["deepfake_probability"]
        prosody_score = prosody_res["prosody_anomaly"]
        speaker_score = speaker_res["speaker_inconsistency"]
        context_score = ctx_res["contextual_risk"]
        temporal_score = w2v_res.get("temporal_inconsistency", 0.5)
        audio_anomalies = cnn_res.get("spectral_anomaly", 0.6)
        
        # Ensemble weighted synthetic score
        synthetic_score = (
            0.30 * spectral_score +
            0.35 * deepfake_score +
            0.20 * prosody_score +
            0.15 * speaker_score
        )
        
        # Overall Risk Score formula (0.0 to 1.0)
        overall_risk = (
            0.45 * synthetic_score +
            0.15 * speaker_score +
            0.15 * audio_anomalies +
            0.10 * temporal_score +
            0.15 * context_score
        )
        
        risk_score_100 = int(round(np.clip(overall_risk * 100, 5, 98)))
        
        if risk_score_100 <= 30:
            risk_level = "LOW"
            rec = "Caller voice patterns align with standard natural vocal dynamics. Standard handling recommended."
        elif risk_score_100 <= 60:
            risk_level = "MEDIUM"
            rec = "Mild prosodic or acoustic variance detected. Monitor call progression."
        elif risk_score_100 <= 80:
            risk_level = "HIGH"
            rec = "Verify the caller via secondary channel (SMS MFA / registered callback) before performing sensitive actions."
        else:
            risk_level = "CRITICAL"
            rec = "DO NOT PROCEED. Immediate step-up challenge or supervisor intervention required. High probability of AI clone."
            
        why_flagged = []
        if spectral_score > 0.65:
            why_flagged.append("High-frequency vocoder dispersion and synthetic spectral harmonics")
        if prosody_score > 0.65:
            why_flagged.append("Robotic pitch contour and lack of human micro-tremor (8-12Hz band)")
        if speaker_score > 0.55:
            why_flagged.append("Speaker embedding discontinuity detected across audio frames")
        if temporal_score > 0.65:
            why_flagged.append("Abrupt unnatural phoneme energy transition detected")
        if context_score > 0.60:
            why_flagged.append(f"Sensitive financial/urgency request identified: {ctx_res.get('alert_message')}")
            
        if not why_flagged:
            why_flagged.append("Acoustic parameters match authentic biometric baseline.")
            
        indicators = {
            "spectral": "HIGH" if spectral_score > 0.7 else ("MEDIUM" if spectral_score > 0.4 else "LOW"),
            "prosody": "HIGH" if prosody_score > 0.7 else ("MEDIUM" if prosody_score > 0.4 else "LOW"),
            "speaker": "HIGH" if speaker_score > 0.7 else ("MEDIUM" if speaker_score > 0.4 else "LOW"),
            "temporal": "HIGH" if temporal_score > 0.7 else ("MEDIUM" if temporal_score > 0.4 else "LOW"),
            "synthetic_pattern": "HIGH" if synthetic_score > 0.65 else ("MEDIUM" if synthetic_score > 0.4 else "LOW")
        }
        
        return {
            "synthetic_probability": round(synthetic_score, 3),
            "spectral_anomaly": round(spectral_score, 3),
            "prosodic_inconsistency": round(prosody_score, 3),
            "speaker_inconsistency": round(speaker_score, 3),
            "temporal_inconsistency": round(temporal_score, 3),
            "contextual_risk": round(context_score, 3),
            "risk_score": risk_score_100,
            "risk_level": risk_level,
            "indicators": indicators,
            "recommendation": rec,
            "why_flagged": why_flagged,
            "model_breakdown": {
                "Spectrogram CNN": round(spectral_score * 100, 1),
                "Wav2Vec2": round(deepfake_score * 100, 1),
                "Prosody Model": round(prosody_score * 100, 1),
                "Speaker Consistency": round((1.0 - speaker_score) * 100, 1)
            }
        }
