import numpy as np
from typing import Dict, Any
from .base import SpeakerConsistencyDetector

class SpeakerConsistencyModel(SpeakerConsistencyDetector):
    """
    Speaker Consistency & Embedding Continuity Tracker.
    Evaluates spectral envelope shift between consecutive time slices to detect speaker splicing.
    """
    def __init__(self):
        self.name = "Speaker Embedding Consistency Tracker (Baseline)"
        self.version = "1.0.4"
        
    def predict(self, signal: np.ndarray, sample_rate: int = 16000) -> Dict[str, Any]:
        half = len(signal) // 2
        if half < 512:
            return {
                "model": self.name,
                "speaker_inconsistency": 0.25,
                "embedding_similarity": 0.92
            }
            
        first_half = signal[:half]
        second_half = signal[half:]
        
        # Approximate spectral envelope correlation
        fft1 = np.abs(np.fft.rfft(first_half * np.hanning(len(first_half))))
        fft2 = np.abs(np.fft.rfft(second_half * np.hanning(len(second_half))))
        
        min_len = min(len(fft1), len(fft2))
        f1 = fft1[:min_len]
        f2 = fft2[:min_len]
        
        norm1 = np.linalg.norm(f1) + 1e-6
        norm2 = np.linalg.norm(f2) + 1e-6
        cosine_sim = float(np.dot(f1, f2) / (norm1 * norm2))
        
        inconsistency = float(np.clip(1.0 - cosine_sim, 0.10, 0.90))
        
        return {
            "model": self.name,
            "speaker_inconsistency": round(inconsistency, 3),
            "embedding_similarity": round(cosine_sim, 3)
        }
