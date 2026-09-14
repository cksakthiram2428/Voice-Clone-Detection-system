import os
import uuid
import numpy as np
from typing import Dict, Any, List
from ..ml.fusion import FusionLayer

class AudioProcessor:
    """
    VoxShield Audio Pipeline:
    - Audio ingestion & normalization
    - Sliding window analysis
    - Suspicious segment localization (e.g., 00:17 - 00:24)
    - Spectrogram generation
    """
    def __init__(self):
        self.fusion = FusionLayer()
        
    def analyze_audio_buffer(self, raw_samples: np.ndarray, sample_rate: int = 16000, context_text: str = "") -> Dict[str, Any]:
        duration = len(raw_samples) / float(sample_rate) if sample_rate > 0 else 10.0
        window_sec = 3.0
        hop_sec = 1.5
        
        window_len = int(window_sec * sample_rate)
        hop_len = int(hop_sec * sample_rate)
        
        segments = []
        suspicious_segments = []
        
        # If audio is very short, analyze as single chunk
        if len(raw_samples) <= window_len:
            res = self.fusion.process_segment(raw_samples, sample_rate, context_text)
            if res["risk_score"] > 60:
                suspicious_segments.append({
                    "start": 0.0,
                    "end": round(duration, 2),
                    "score": round(res["synthetic_probability"], 2),
                    "dominant_indicator": "Synthetic Pattern",
                    "explanation": "Elevated synthetic vocoder harmonics throughout segment."
                })
            overall = res
        else:
            # Sliding window localization
            window_scores = []
            for start_idx in range(0, len(raw_samples) - window_len + 1, hop_len):
                chunk = raw_samples[start_idx : start_idx + window_len]
                t_start = start_idx / float(sample_rate)
                t_end = (start_idx + window_len) / float(sample_rate)
                
                res = self.fusion.process_segment(chunk, sample_rate, context_text)
                window_scores.append(res)
                
                # Check suspicious threshold
                if res["risk_score"] >= 65:
                    suspicious_segments.append({
                        "start": round(t_start, 2),
                        "end": round(t_end, 2),
                        "score": round(res["synthetic_probability"], 2),
                        "dominant_indicator": "Spectral Anomaly" if res["spectral_anomaly"] > 0.7 else "Prosodic Inconsistency",
                        "explanation": f"Unusual frequency contour detected at {round(t_start,1)}s - {round(t_end,1)}s with high synthetic confidence."
                    })
                    
            # Overall call score is aggregate of most critical window + context
            avg_risk = int(np.mean([w["risk_score"] for w in window_scores]))
            max_risk = max([w["risk_score"] for w in window_scores])
            final_risk = int(0.6 * max_risk + 0.4 * avg_risk)
            
            # Re-evaluate overall
            overall = self.fusion.process_segment(raw_samples[:min(len(raw_samples), 16000*10)], sample_rate, context_text)
            overall["risk_score"] = final_risk
            
        case_id = f"VX-2026-{uuid.uuid4().hex[:6].upper()}"
        
        # Generate lightweight spectrogram matrix for visualization
        spectrogram_data = self._generate_spectrogram_matrix(raw_samples, sample_rate)
        
        return {
            "case_id": case_id,
            "duration": round(duration, 2),
            "timestamp": 0.0,
            "overall_results": overall,
            "suspicious_segments": suspicious_segments,
            "spectrogram": spectrogram_data
        }
        
    def _generate_spectrogram_matrix(self, samples: np.ndarray, sample_rate: int, num_bins: int = 32, num_steps: int = 40) -> List[List[float]]:
        """Generates a normalized 2D energy grid representing time vs frequency for frontend rendering"""
        if len(samples) < 512:
            return [[0.1 for _ in range(num_steps)] for _ in range(num_bins)]
            
        step_size = max(1, len(samples) // num_steps)
        matrix = []
        
        for b in range(num_bins):
            row = []
            for s in range(num_steps):
                start = s * step_size
                chunk = samples[start : start + min(512, step_size)]
                if len(chunk) > 0:
                    fft = np.abs(np.fft.rfft(chunk))
                    idx = min(len(fft)-1, int((b / num_bins) * len(fft)))
                    val = float(fft[idx]) if len(fft) > 0 else 0.1
                    row.append(round(min(1.0, val * 2.0), 3))
                else:
                    row.append(0.0)
            matrix.append(row)
        return matrix
