from abc import ABC, abstractmethod
from typing import Dict, Any
import numpy as np

class BaseVoiceDetector(ABC):
    """Abstract Base Class for VoxShield Voice Detectors"""
    
    @abstractmethod
    def predict(self, signal: np.ndarray, sample_rate: int = 16000) -> Dict[str, Any]:
        """Runs detection inference and returns probability and feature contributions"""
        pass

class SpectrogramDetector(BaseVoiceDetector):
    pass

class DeepSpeechDetector(BaseVoiceDetector):
    pass

class ProsodyDetector(BaseVoiceDetector):
    pass

class SpeakerConsistencyDetector(BaseVoiceDetector):
    pass
