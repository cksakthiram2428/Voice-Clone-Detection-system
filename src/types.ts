export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type InferenceMode = 'edge' | 'cloud';
export type CallStatus = 'active' | 'analyzing' | 'flagged' | 'verified' | 'escalated' | 'terminated';

export interface ChannelThresholds {
  uiBanner: number; // default 40
  smsAlert: number; // default 70
  emailDigest: number; // default 80
  secopsWebhook: number; // default 90
}

export interface MultiChannelConfig {
  smsRecipientNumber: string;
  emailRecipientAddress: string;
  webhookUrl: string;
  soundAlertEnabled: boolean;
  autoEscalateOnCritical: boolean;
  thresholds: ChannelThresholds;
}

export interface DispatchReceipt {
  id: string;
  timestamp: string;
  channel: 'UI_BANNER' | 'SMS' | 'EMAIL' | 'SECOPS_WEBHOOK';
  recipient: string;
  status: 'DELIVERED' | 'DISPATCHING' | 'QUEUED' | 'ACKNOWLEDGED';
  latencyMs: number;
  triggerScore: number;
  summary: string;
}

export interface BiometricMetrics {
  overallAuthenticityScore: number; // 0-100 (high = authentic)
  cloneRiskScore: number; // 0-100 (high = clone risk)
  
  // Acoustic layer
  vocoderArtifactScore: number; // 0-100 (high = synthetic vocoder detected)
  phaseDiscontinuity: number; // 0-100
  spectralCentroidHz: number; // e.g. 1850 Hz
  harmonicToNoiseRatioDb: number; // e.g. 18.4 dB
  
  // Prosody layer
  pitchContourVariance: number; // e.g. 12.8 Hz
  microTremorHz: number; // natural human 8-12Hz tremor
  jitterPercent: number; // 0.4% - 3.2%
  shimmerPercent: number; // 1.2% - 8.5%
  
  // Behavioral & Breathing
  glottalPulseRegularity: number; // 0-100
  naturalBreathRatePerMin: number; // e.g. 14 / min or 0 (synthetic void)
  speechPaceWpm: number; // words per min
  
  // Biometric Enrolled Delta
  formantMatchF1: number; // Hz
  formantMatchF2: number; // Hz
  formantMatchF3: number; // Hz
  enrolledDistanceCosine: number; // 0 - 1 (1 = identical to profile)
}

export interface TranscriptEntry {
  id: string;
  timestamp: string;
  seconds: number;
  speaker: 'Caller' | 'Operator' | 'System';
  text: string;
  isArtifact: boolean;
  artifactLabel?: string;
  riskContribution: number;
}

export interface EnrolledVoiceprint {
  id: string;
  personName: string;
  corporateRole: string;
  department: string;
  enrolledDate: string;
  sampleCount: number;
  sampleDurationSec: number;
  baselinePitchHz: number;
  baselineFormants: [number, number, number];
  baselineHNR: number;
  baselineJitter: number;
  baselineShimmer: number;
  voiceprintHash: string;
}

export interface AlertNotification {
  id: string;
  timestamp: string;
  level: RiskLevel;
  type: 'VOCODER_GLITCH' | 'PITCH_FLATTENING' | 'ENROLLED_MISMATCH' | 'PHRASE_CADENCE' | 'BREATH_VOID' | 'HIGH_RISK_THRESHOLD';
  title: string;
  description: string;
  channel: 'UI' | 'SMS' | 'EMAIL' | 'SECOPS_WEBHOOK' | 'ALL';
  acknowledged: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  analyst: string;
  role: string;
  action: string;
  targetCallId: string;
  riskSnapshot: number;
  outcome: string;
  complianceHash: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?: string;
  linkedCaseId?: string;
  suggestedActions?: Array<{
    label: string;
    actionType: string;
    payload?: any;
  }>;
}

export interface ForensicChatContext {
  activeCaseId?: string;
  claimedIdentity?: string;
  riskScore?: number;
  riskLevel?: string;
  dominantIndicators?: string[];
  telemetrySnapshot?: {
    cnnScore: number;
    wav2vec2Score: number;
    prosodyScore: number;
    speakerScore: number;
    fusionScore: number;
  };
}

export interface CallScenario {
  id: string;
  title: string;
  scenarioType: 'CEO_FRAUD_CLONE' | 'GENUINE_CUSTOMER_WIRE' | 'HELPDESK_MFA_BYPASS' | 'EXECUTIVE_EMERGENCY_DEEPFAKE' | 'INDIAN_BANKING_FRAUD';
  callerName: string;
  claimedIdentity: string;
  targetAccount: string;
  transactionAmount?: string;
  language: string;
  accent: string;
  sampleRateKhz: number;
  initialRiskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  keyDetectionTells: string[];
  metrics: BiometricMetrics;
  enrolledProfile: EnrolledVoiceprint;
  transcripts: TranscriptEntry[];
  recommendedSteps: string[];
}

export type ModelArchitecture = 
  | 'SPECTROGRAM_CNN' 
  | 'WAV2VEC2_TRANSFORMER' 
  | 'PROSODY_PITCH' 
  | 'SPEAKER_ECAPA_TDNN' 
  | 'ENSEMBLE_STACKER';

export type TrainingStatus = 
  | 'IDLE' 
  | 'PREPARING_DATA' 
  | 'AUGMENTING' 
  | 'TRAINING' 
  | 'EVALUATING' 
  | 'COMPLETED' 
  | 'FAILED' 
  | 'PAUSED';

export interface DatasetOption {
  id: string;
  name: string;
  category: 'BENCHMARK' | 'CUSTOM' | 'SYNTHETIC_AUGMENTED';
  totalSamples: number;
  realSamples: number;
  syntheticSamples: number;
  sampleRate: string;
  description: string;
  format: string;
  isEnrolled?: boolean;
}

export interface TrainingHyperparameters {
  epochs: number;
  batchSize: number;
  learningRate: number;
  optimizer: 'AdamW' | 'Lion' | 'SGD_Momentum';
  lossFunction: 'FocalLoss' | 'BCE_With_Logits' | 'ArcFace' | 'SupConLoss';
  lrScheduler: 'CosineAnnealing' | 'LinearWarmup' | 'StepLR';
  weightDecay: number;
  augmentSpecAugment: boolean;
  augmentBackgroundNoise: boolean;
  augmentTelephonyCodec: boolean;
  labelSmoothing: number;
}

export interface EpochMetric {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  valAccuracy: number;
  valEer: number;
  learningRate: number;
  stepThroughput: number;
  elapsedSec: number;
}

export interface ModelCheckpoint {
  id: string;
  modelArch: ModelArchitecture;
  modelName: string;
  versionName: string;
  datasetName: string;
  finalEer: number;
  finalAccuracy: number;
  trainedAt: string;
  trainedBy: string;
  parametersMillion: string;
  status: 'ACTIVE_PRODUCTION' | 'CANDIDATE' | 'ARCHIVED';
  downloadWeightsName: string;
}

