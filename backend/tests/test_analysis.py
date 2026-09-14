import pytest
import numpy as np
from backend.app.ml.fusion import FusionLayer
from backend.app.audio.features import calculate_spectral_features, calculate_prosody_features
from backend.app.ml.context_analyzer import ContextAnalyzer

def test_feature_extraction():
    # 1 second test sine tone
    sr = 16000
    t = np.linspace(0, 1.0, sr)
    signal = np.sin(2 * np.pi * 440 * t).astype(np.float32)
    
    spec_feat = calculate_spectral_features(signal, sr)
    assert "spectral_centroid" in spec_feat
    assert spec_feat["spectral_centroid"] > 0
    
    pros_feat = calculate_prosody_features(signal, sr)
    assert "pitch_mean" in pros_feat

def test_context_analyzer():
    analyzer = ContextAnalyzer()
    res = analyzer.analyze("Please transfer ₹10,00,000 immediately to offshore account.")
    assert res["contextual_risk"] > 0.60
    assert "transfer" in res["detected_triggers"]
    assert "10,00,000" in res["detected_triggers"]

def test_fusion_pipeline():
    fusion = FusionLayer()
    sr = 16000
    signal = (np.random.rand(sr * 3) - 0.5).astype(np.float32)
    res = fusion.process_segment(signal, sr, "Emergency money transfer")
    
    assert 0 <= res["risk_score"] <= 100
    assert res["risk_level"] in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    assert "indicators" in res
    assert "why_flagged" in res
