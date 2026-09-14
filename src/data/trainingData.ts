import { DatasetOption, ModelArchitecture, ModelCheckpoint, TrainingHyperparameters } from '../types';

export interface TrainableModelDef {
  id: ModelArchitecture;
  name: string;
  category: string;
  framework: string;
  description: string;
  inputShape: string;
  defaultEpochs: number;
  defaultLr: number;
  recommendedBatchSize: number;
  currentEer: string;
  currentAccuracy: string;
  targetFeature: string;
  bestFor: string;
  parametersMillion: string;
}

export const TRAINABLE_MODELS: TrainableModelDef[] = [
  {
    id: 'SPECTROGRAM_CNN',
    name: 'Spectrogram CNN v2.4 (Phase & Vocoder)',
    category: 'High-Frequency Acoustic Layer',
    framework: 'PyTorch TorchScript / Librosa Mel-Scale',
    description: 'Specialized 2D convolutional neural network trained on log-mel spectrograms to catch vocoder phase jitter and spectral rolloff artifacts.',
    inputShape: '[Batch, 1, 128, 512] (Mel-bands x Time)',
    defaultEpochs: 10,
    defaultLr: 0.0003,
    recommendedBatchSize: 32,
    currentEer: '5.1%',
    currentAccuracy: '94.9%',
    targetFeature: 'Acoustic Phase Discontinuity (3.8 - 8 kHz)',
    bestFor: 'ElevenLabs, VALL-E, and HiFi-GAN phase irregularities',
    parametersMillion: '14.2M'
  },
  {
    id: 'WAV2VEC2_TRANSFORMER',
    name: 'Wav2Vec2 Deep Speech Latent (SSL)',
    category: 'Self-Supervised Speech Representation',
    framework: 'HuggingFace Transformers / PyTorch',
    description: 'Fine-tunes the top transformer layers of Wav2Vec2-XLSR on raw 16kHz audio to detect unnatural phoneme contextual transitions.',
    inputShape: '[Batch, 16000 * 3] (Raw PCM 3-sec frames)',
    defaultEpochs: 8,
    defaultLr: 0.00005,
    recommendedBatchSize: 16,
    currentEer: '3.8%',
    currentAccuracy: '96.2%',
    targetFeature: 'Latent Speech Context & Acoustic Glitches',
    bestFor: 'Zero-shot neural voice cloning and multilingual deepfakes',
    parametersMillion: '94.8M'
  },
  {
    id: 'PROSODY_PITCH',
    name: 'Prosody & Pitch Estimator (F0 Tremor GMM)',
    category: 'Biophysical Laryngeal Tremor Layer',
    framework: 'Scipy C-Engine / LightGBM Classifier',
    description: 'Tracks fundamental frequency F0 contour variance, micro-tremor, and vocal shimmer to detect robotic pitch flattening.',
    inputShape: '[Batch, 64] (Jitter, Shimmer, HNR, F0 Delta)',
    defaultEpochs: 15,
    defaultLr: 0.001,
    recommendedBatchSize: 64,
    currentEer: '7.2%',
    currentAccuracy: '92.8%',
    targetFeature: 'Human laryngeal micro-tremor (8-12Hz)',
    bestFor: 'Identifying mechanical monotonic speech synthesis',
    parametersMillion: '2.4M'
  },
  {
    id: 'SPEAKER_ECAPA_TDNN',
    name: 'Speaker Baseline Biometric (ECAPA-TDNN)',
    category: 'Speaker Verification & Formant Alignment',
    framework: 'SpeechBrain / ResNet-34',
    description: 'Computes deep speaker embeddings (192-dim) and cross-references against enrolled VIP executive voiceprints.',
    inputShape: '[Batch, 80, 300] (MFCC Filterbanks)',
    defaultEpochs: 12,
    defaultLr: 0.0002,
    recommendedBatchSize: 32,
    currentEer: '6.0%',
    currentAccuracy: '94.0%',
    targetFeature: 'Vocal Tract Formants F1/F2/F3 Resonance',
    bestFor: 'Preventing impersonation of specific VIP executives',
    parametersMillion: '20.8M'
  },
  {
    id: 'ENSEMBLE_STACKER',
    name: 'Ensemble Meta-Classifier (Multi-Model Fusion)',
    category: 'Decision Fusion & Calibrated Risk Stacker',
    framework: 'Logistic Regression / Calibrated MLP Stacker',
    description: 'Optimizes dynamic weighting vectors across acoustic, prosodic, phonetic, and biometric layers for unified risk scoring.',
    inputShape: '[Batch, 5] (Individual Model Confidence Probabilities)',
    defaultEpochs: 20,
    defaultLr: 0.005,
    recommendedBatchSize: 128,
    currentEer: '2.8%',
    currentAccuracy: '97.2%',
    targetFeature: 'Cross-Domain Ensemble Reliability Fusion',
    bestFor: 'Minimizing enterprise false-positives under noisy phone lines',
    parametersMillion: '0.1M'
  }
];

export const BENCHMARK_DATASETS: DatasetOption[] = [
  {
    id: 'asvspoof-2021-df',
    name: 'ASVspoof 2021 Deepfake (Official Benchmark)',
    category: 'BENCHMARK',
    totalSamples: 30600,
    realSamples: 12400,
    syntheticSamples: 18200,
    sampleRate: '16 kHz, 16-bit PCM WAV',
    description: 'Standard international benchmark featuring over 100 neural TTS and voice conversion algorithms with diverse codec compressions.',
    format: 'WAV + Metadata TSV'
  },
  {
    id: 'in-the-wild-clones',
    name: 'In-The-Wild Clones (ElevenLabs / Tortoise / RVC)',
    category: 'BENCHMARK',
    totalSamples: 10900,
    realSamples: 4100,
    syntheticSamples: 6800,
    sampleRate: '16-44.1 kHz FLAC/WAV',
    description: 'Scraped and verified real-world voice clones generated using commercial APIs, open-source diffusion models, and real telephone wiretaps.',
    format: 'FLAC / WAV'
  },
  {
    id: 'enterprise-vip-voicebank',
    name: 'Enterprise VIP Voicebank (Executive Baseline + Attacks)',
    category: 'BENCHMARK',
    totalSamples: 2200,
    realSamples: 1250,
    syntheticSamples: 950,
    sampleRate: '8-16 kHz Telephony WAV',
    description: 'Proprietary financial institution recordings of verified C-suite executives alongside targeted social-engineering voice clone red-team attacks.',
    format: 'WAV (G.711 / Opus encoded)',
    isEnrolled: true
  },
  {
    id: 'telephony-multilingual',
    name: 'Global Telephony Corpus (English, Hindi, Mandarin, Spanish)',
    category: 'BENCHMARK',
    totalSamples: 8400,
    realSamples: 4200,
    syntheticSamples: 4200,
    sampleRate: '8 kHz GSM Bandwidth',
    description: 'Low-bitrate compressed calls simulating mobile carrier PSTN handover, VoIP packet loss, and localized dialect synthetic speech.',
    format: 'GSM 8kHz WAV'
  }
];

export const DEFAULT_HYPERPARAMETERS: TrainingHyperparameters = {
  epochs: 10,
  batchSize: 32,
  learningRate: 0.0003,
  optimizer: 'AdamW',
  lossFunction: 'FocalLoss',
  lrScheduler: 'CosineAnnealing',
  weightDecay: 0.01,
  augmentSpecAugment: true,
  augmentBackgroundNoise: true,
  augmentTelephonyCodec: true,
  labelSmoothing: 0.05
};

export const INITIAL_CHECKPOINTS: ModelCheckpoint[] = [
  {
    id: 'chk-prod-01',
    modelArch: 'SPECTROGRAM_CNN',
    modelName: 'Spectrogram CNN',
    versionName: 'v2.4.1 (Production Baseline)',
    datasetName: 'ASVspoof 2021 DF + Enterprise VIP',
    finalEer: 5.1,
    finalAccuracy: 94.9,
    trainedAt: '2026-08-28 14:20 UTC',
    trainedBy: 'Dr. Alistair Vance (Lead ML Scientist)',
    parametersMillion: '14.2M',
    status: 'ACTIVE_PRODUCTION',
    downloadWeightsName: 'spectrogram_cnn_v2.4.1.pt'
  },
  {
    id: 'chk-cand-02',
    modelArch: 'WAV2VEC2_TRANSFORMER',
    modelName: 'Wav2Vec2 Deep Speech',
    versionName: 'v1.9.0 (Fine-Tuned Candidate)',
    datasetName: 'In-The-Wild Clones v2.1',
    finalEer: 3.8,
    finalAccuracy: 96.2,
    trainedAt: '2026-09-04 09:12 UTC',
    trainedBy: 'Sarah Lin (Audio Forensic Lead)',
    parametersMillion: '94.8M',
    status: 'CANDIDATE',
    downloadWeightsName: 'wav2vec2_clonedetect_v1.9.pt'
  },
  {
    id: 'chk-arch-03',
    modelArch: 'PROSODY_PITCH',
    modelName: 'Prosody & Pitch Estimator',
    versionName: 'v3.1.2 (Legacy Checkpoint)',
    datasetName: 'ASVspoof 2019 PA',
    finalEer: 7.2,
    finalAccuracy: 92.8,
    trainedAt: '2026-07-15 18:44 UTC',
    trainedBy: 'system_daemon',
    parametersMillion: '2.4M',
    status: 'ARCHIVED',
    downloadWeightsName: 'prosody_gmm_v3.1.2.bin'
  },
  {
    id: 'chk-prod-04',
    modelArch: 'ENSEMBLE_STACKER',
    modelName: 'Ensemble Meta-Stacker',
    versionName: 'v4.0.0 (Production Ensemble)',
    datasetName: 'Full Multi-Domain Unified Validation Set',
    finalEer: 2.8,
    finalAccuracy: 97.2,
    trainedAt: '2026-09-08 22:30 UTC',
    trainedBy: 'Dr. Alistair Vance',
    parametersMillion: '0.1M',
    status: 'ACTIVE_PRODUCTION',
    downloadWeightsName: 'ensemble_stacker_v4.onnx'
  }
];

export interface AudioVerificationSample {
  id: string;
  name: string;
  type: 'REAL' | 'SYNTHETIC';
  generator: string;
  durationSec: number;
  scenario: string;
  baselineScore: number;
  fineTunedScore: number;
  groundTruthVerdict: string;
  audioFeatures: {
    f0Mean: string;
    jitter: string;
    vocoderArtifact: string;
    phaseResidual: string;
  };
}

export const VERIFICATION_SAMPLES: AudioVerificationSample[] = [
  {
    id: 'sample-01',
    name: 'Executive Wire Request (ElevenLabs v2 Clone)',
    type: 'SYNTHETIC',
    generator: 'ElevenLabs Multilingual v2 Voice Cloning',
    durationSec: 14.2,
    scenario: 'Spoofed urgent $850,000 corporate escrow transfer',
    baselineScore: 78,
    fineTunedScore: 94,
    groundTruthVerdict: 'SYNTHETIC DEEPFAKE (Correctly Caught with Higher Confidence)',
    audioFeatures: {
      f0Mean: '124 Hz (Flaccid contour)',
      jitter: '0.21% (Machine robotic)',
      vocoderArtifact: '92% in 4.1 kHz band',
      phaseResidual: '0.089 rad/sec discontinuity'
    }
  },
  {
    id: 'sample-02',
    name: 'Authentic CEO Boardroom Briefing (Genuine)',
    type: 'REAL',
    generator: 'Genuine Human Vocal Cord / Clean Shure Mic',
    durationSec: 22.0,
    scenario: 'Live quarterly guidance discussion',
    baselineScore: 24,
    fineTunedScore: 6,
    groundTruthVerdict: 'GENUINE AUTHENTIC (False Alarm Dropped to Near Zero)',
    audioFeatures: {
      f0Mean: '118 Hz (Natural 10.4Hz micro-tremor)',
      jitter: '1.42% (Normal physiological)',
      vocoderArtifact: '4% (Background room echo only)',
      phaseResidual: 'Continuous natural glottal pulses'
    }
  },
  {
    id: 'sample-03',
    name: 'Customer Support Password Reset (Tortoise TTS)',
    type: 'SYNTHETIC',
    generator: 'Tortoise Diffusion Model + RVC Pitch Shift',
    durationSec: 9.8,
    scenario: 'Fraudulent helpdesk MFA bypass attempt',
    baselineScore: 68,
    fineTunedScore: 91,
    groundTruthVerdict: 'SYNTHETIC DEEPFAKE (Caught subtle diffusion whisper noise)',
    audioFeatures: {
      f0Mean: '196 Hz (Static pitch floor)',
      jitter: '0.18% (Zero human jitter)',
      vocoderArtifact: '88% high-frequency cut',
      phaseResidual: 'Diffusion iterative denoising noise floor'
    }
  }
];
