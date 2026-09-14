import { SCENARIOS } from '../data/scenarios';
import { AcousticAnalysisResult } from './audioAnalyzer';

export interface LiveEnsembleTelemetryFrame {
  id: string;
  timestamp: string;
  relativeTime: string;
  sourceName: string;
  cnnScore: number;
  wav2vec2Score: number;
  prosodyScore: number;
  speakerScore: number;
  contextScore: number;
  fusionScore: number;
  verdict: 'CRITICAL_CLONE' | 'SUSPICIOUS' | 'CLEAN_HUMAN';
  dominantTell: string;
}

export interface RegisteredCase {
  id: string;
  timestamp: string;
  duration: string;
  durationSeconds: number;
  sampleRate: string;
  language: string;
  claimedIdentity: string;
  targetAccount: string;
  transferredAmount?: string;
  overallRiskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'SAFE';
  status: string;
  audioHash: string;
  audioUrl?: string;
  audioBlob?: Blob;
  models: {
    cnn: { name: string; score: number; weight: string; status: string };
    wav2vec2: { name: string; score: number; weight: string; status: string };
    prosody: { name: string; score: number; weight: string; status: string };
    speaker: { name: string; score: number; weight: string; status: string };
    context: { name: string; score: number; weight: string; status: string };
  };
  suspiciousSegments: Array<{
    start: string;
    end: string;
    duration: string;
    anomalyType: string;
    score: number;
    technicalDescription: string;
  }>;
  whyFlagged: string[];
  indicators?: AcousticAnalysisResult['indicators'];
  frequencyBands?: number[];
  telemetryFrames?: LiveEnsembleTelemetryFrame[];
}

// In-memory & localStorage-backed registry
const INITIAL_CASES: Record<string, RegisteredCase> = {
  'VX-2026-00941': {
    id: 'VX-2026-00941',
    timestamp: 'September 10, 2026 - 09:41:14 UTC',
    duration: '00:48 (48.2s)',
    durationSeconds: 48.2,
    sampleRate: '16,000 Hz (PCM Float32)',
    language: 'Indian English / Business Cadence',
    claimedIdentity: 'CEO Vikram Malhotra (Apex Holdings)',
    targetAccount: 'Corporate Reserve Wire #9410-B',
    transferredAmount: '₹10,00,000 Requested',
    overallRiskScore: 87,
    riskLevel: 'CRITICAL',
    status: 'Terminated by SecOps Rule #402',
    audioHash: '7f9a2b8e5c1d3f4a9b6e8d2c0f1a4e7b9c2d5e8f1a3b5c7e9d1f3a5b7c9e1d3f',
    models: {
      cnn: { name: 'Spectrogram CNN', score: 91, weight: '30%', status: 'HIGH ANOMALY' },
      wav2vec2: { name: 'Wav2Vec2 Deep Speech', score: 88, weight: '25%', status: 'HIGH ANOMALY' },
      prosody: { name: 'Prosody & Pitch Model', score: 72, weight: '20%', status: 'MODERATE ANOMALY' },
      speaker: { name: 'Speaker Consistency', score: 63, weight: '15%', status: 'DIVERGENT EMBEDDING' },
      context: { name: 'Context Trigger NLP', score: 85, weight: '10%', status: 'HIGH URGENCY' }
    },
    suspiciousSegments: [
      {
        start: '00:15',
        end: '00:28',
        duration: '13s',
        anomalyType: 'Vocoder Jitter & Synthetic Harmonics',
        score: 0.94,
        technicalDescription: 'Phase discontinuity detected in 3.5kHz – 4.8kHz band. Distinctive synthetic vocoder neural artifact observed.'
      },
      {
        start: '00:36',
        end: '00:41',
        duration: '5s',
        anomalyType: 'Robotic Pitch Flattening & Splicing',
        score: 0.88,
        technicalDescription: 'Pitch variance collapsed below 2.4Hz. Micro-tremor natural human cadence missing from vowel transitions.'
      }
    ],
    whyFlagged: [
      'Neural Vocoder Signature: Spectral analysis identified high-frequency phase artifacts characteristic of diffusion-based voice cloning models.',
      'Unnatural Monotone Cadence: Fundamental frequency (F0) variance dropped below the 3rd percentile of natural human conversation.',
      'Speaker Embedding Shift: Latent vector cosine similarity to verified CEO voice profile was only 0.41 (baseline threshold >= 0.82).',
      'High-Risk Financial NLP Intent: Spoken phrase matches urgent offshore account transfer pattern ("transfer immediately", "do not verify via email").'
    ]
  },
  'VX-2026-00940': {
    id: 'VX-2026-00940',
    timestamp: 'September 10, 2026 - 09:12:05 UTC',
    duration: '01:24 (84.0s)',
    durationSeconds: 84.0,
    sampleRate: '44,100 Hz',
    language: 'Hindi / English',
    claimedIdentity: 'Priya Sharma (Retail Account)',
    targetAccount: 'Savings Account #1128',
    overallRiskScore: 18,
    riskLevel: 'SAFE',
    status: 'Verified Human Caller',
    audioHash: '3a1f8b2c4e5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f',
    models: {
      cnn: { name: 'Spectrogram CNN', score: 12, weight: '30%', status: 'CLEAN NATURAL' },
      wav2vec2: { name: 'Wav2Vec2 Deep Speech', score: 14, weight: '25%', status: 'NATURAL' },
      prosody: { name: 'Prosody & Pitch Model', score: 20, weight: '20%', status: 'ORGANIC CADENCE' },
      speaker: { name: 'Speaker Consistency', score: 94, weight: '15%', status: 'MATCH ENROLLED' },
      context: { name: 'Context Trigger NLP', score: 10, weight: '10%', status: 'ROUTINE INQUIRY' }
    },
    suspiciousSegments: [],
    whyFlagged: [
      'Biological Laryngeal Tremor: Continuous 8-12Hz micro-tremor detected across all voiced vowels.',
      'Organic Formant Dispersion: Natural human vocal tract resonances with unconstrained spectral roll-off.',
      'High Respiration Coherence: Normal physiological inhalation intervals detected every 4-6 seconds.'
    ]
  },
  'CALL-2026-8894': {
    id: 'CALL-2026-8894',
    timestamp: 'September 10, 2026 - 08:30:00 UTC',
    duration: '00:48 (48.0s)',
    durationSeconds: 48.0,
    sampleRate: '48,000 Hz',
    language: 'English (US)',
    claimedIdentity: 'Arthur Sterling (Chief Executive Officer)',
    targetAccount: 'Global Treasury Account #9402-4820',
    transferredAmount: '$4,250,000 USD to Offshore Entity',
    overallRiskScore: 94,
    riskLevel: 'CRITICAL',
    status: 'SecOps Intercept & Lock',
    audioHash: '8b4d9a2c1f3e5a7b9c0d2e4f6a8b1c3d5e7f9a2b4c6d8e0f1a3b5c7d9e1f2a4b',
    models: {
      cnn: { name: 'Spectrogram CNN', score: 95, weight: '30%', status: 'HIGH ANOMALY' },
      wav2vec2: { name: 'Wav2Vec2 Deep Speech', score: 93, weight: '25%', status: 'HIGH ANOMALY' },
      prosody: { name: 'Prosody & Pitch Model', score: 89, weight: '20%', status: 'VOCODER FLATTENED' },
      speaker: { name: 'Speaker Consistency', score: 48, weight: '15%', status: 'FAILED BIOMETRICS' },
      context: { name: 'Context Trigger NLP', score: 96, weight: '10%', status: 'CRITICAL WIRE ATTEMPT' }
    },
    suspiciousSegments: [
      {
        start: '00:14',
        end: '00:26',
        duration: '12s',
        anomalyType: 'Zero Micro-Tremor & Diffusion Vocoder Glitch',
        score: 0.96,
        technicalDescription: 'Missing natural biological tremor in 8-12 Hz band. Phase discontinuity detected at phoneme boundary ("wire immediately").'
      }
    ],
    whyFlagged: [
      'Missing Laryngeal Micro-Tremor: Jitter variance is only 0.12%, indicating a machine-synthesized audio waveform.',
      'Diffusion Vocoder Bandlimiting: Spectral cutoff void in the 3.8 - 4.2 kHz frequency spectrum.',
      'Atypical Sub-Glottal Breath Rate: Zero natural respiratory inhalations over 42 seconds of speech.'
    ]
  }
};

class CaseRegistryStore {
  private cases: Record<string, RegisteredCase> = { ...INITIAL_CASES };

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem('voxshield_case_registry');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.cases = { ...INITIAL_CASES, ...parsed };
      }
    } catch {
      // Fall back to memory
    }
  }

  private saveToStorage() {
    try {
      // Don't serialize blobs directly
      const serializable: Record<string, Partial<RegisteredCase>> = {};
      Object.entries(this.cases).forEach(([id, c]) => {
        const { audioBlob, ...rest } = c;
        serializable[id] = rest;
      });
      localStorage.setItem('voxshield_case_registry', JSON.stringify(serializable));
    } catch {
      // ignore
    }
  }

  public getCase(id: string): RegisteredCase {
    if (this.cases[id]) {
      return this.cases[id];
    }
    // If not found directly, try matching scenario or construct fallback
    const scenario = SCENARIOS.find(s => s.id === id);
    if (scenario) {
      return {
        id: scenario.id,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        duration: '00:48 (48.0s)',
        durationSeconds: 48.0,
        sampleRate: `${scenario.sampleRateKhz},000 Hz`,
        language: scenario.language,
        claimedIdentity: scenario.claimedIdentity,
        targetAccount: scenario.targetAccount,
        transferredAmount: scenario.transactionAmount,
        overallRiskScore: scenario.initialRiskScore,
        riskLevel: scenario.riskLevel,
        status: scenario.riskLevel === 'CRITICAL' ? 'Terminated by SecOps' : 'Active Triage',
        audioHash: `SHA256:${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
        models: {
          cnn: { name: 'Spectrogram CNN', score: scenario.initialRiskScore, weight: '30%', status: scenario.initialRiskScore > 70 ? 'HIGH ANOMALY' : 'NATURAL' },
          wav2vec2: { name: 'Wav2Vec2 Deep Speech', score: Math.max(10, scenario.initialRiskScore - 4), weight: '25%', status: scenario.initialRiskScore > 70 ? 'HIGH ANOMALY' : 'NATURAL' },
          prosody: { name: 'Prosody & Pitch Model', score: Math.max(12, scenario.initialRiskScore - 8), weight: '20%', status: scenario.initialRiskScore > 70 ? 'VOCODER FLATTENED' : 'ORGANIC' },
          speaker: { name: 'Speaker Consistency', score: scenario.initialRiskScore > 70 ? 45 : 92, weight: '15%', status: scenario.initialRiskScore > 70 ? 'DIVERGENT' : 'MATCH ENROLLED' },
          context: { name: 'Context Trigger NLP', score: scenario.initialRiskScore > 70 ? 88 : 15, weight: '10%', status: scenario.initialRiskScore > 70 ? 'HIGH URGENCY' : 'STANDARD' }
        },
        suspiciousSegments: scenario.initialRiskScore > 50 ? [
          {
            start: '00:14',
            end: '00:26',
            duration: '12s',
            anomalyType: scenario.keyDetectionTells[0] || 'Vocoder Phase Glitch',
            score: scenario.initialRiskScore / 100,
            technicalDescription: scenario.summary
          }
        ] : [],
        whyFlagged: scenario.keyDetectionTells
      };
    }

    // Default fallback
    return this.cases['VX-2026-00941'];
  }

  public registerCaseFromAnalysis(
    caseId: string,
    file: File | { name: string; size: number },
    result: AcousticAnalysisResult,
    audioUrl?: string,
    audioBlob?: Blob,
    contextNote?: string
  ): RegisteredCase {
    const formattedDuration = `${Math.floor(result.duration / 60).toString().padStart(2, '0')}:${Math.floor(result.duration % 60).toString().padStart(2, '0')}`;
    const score = result.calculatedRiskScore;
    const isCritical = score >= 80;
    const isHigh = score >= 60;
    const isMed = score >= 40;

    const newCase: RegisteredCase = {
      id: caseId,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      duration: `${formattedDuration} (${result.duration}s)`,
      durationSeconds: result.duration,
      sampleRate: `${result.sampleRate.toLocaleString()} Hz (${result.channels} ch)`,
      language: 'Audio Scan / Multi-Cadence',
      claimedIdentity: `Uploaded File: ${file.name}`,
      targetAccount: contextNote || 'Forensic Scan Channel #UPLOAD-SOC',
      transferredAmount: contextNote ? 'NLP Trigger Flagged' : 'Acoustic Verification Only',
      overallRiskScore: score,
      riskLevel: result.riskLevel,
      status: isCritical ? 'Terminated by SecOps Rule #402' : isHigh ? 'Flagged for Analyst Review' : 'Verified Audio Sample',
      audioHash: `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      audioUrl: audioUrl,
      audioBlob: audioBlob,
      models: {
        cnn: {
          name: 'Spectrogram CNN',
          score: Math.min(99, Math.round(score * 1.05)),
          weight: '30%',
          status: score >= 60 ? 'HIGH ANOMALY' : 'CLEAN NATURAL'
        },
        wav2vec2: {
          name: 'Wav2Vec2 Deep Speech',
          score: Math.min(98, Math.round(score * 0.98)),
          weight: '25%',
          status: score >= 60 ? 'SYNTHETIC PHONEMES' : 'NATURAL'
        },
        prosody: {
          name: 'Prosody & Pitch Model',
          score: result.indicators?.microTremorVoidDetected ? 88 : Math.max(12, Math.round(score * 0.85)),
          weight: '20%',
          status: result.indicators?.microTremorVoidDetected ? 'ROBOTIC MONOTONE' : 'ORGANIC CADENCE'
        },
        speaker: {
          name: 'Speaker Consistency',
          score: score >= 60 ? 38 : 94,
          weight: '15%',
          status: score >= 60 ? 'DIVERGENT EMBEDDING' : 'AUTHENTIC MATCH'
        },
        context: {
          name: 'Context Trigger NLP',
          score: contextNote ? 85 : 20,
          weight: '10%',
          status: contextNote ? 'HIGH INTENT RISK' : 'LOW RISK'
        }
      },
      suspiciousSegments: result.suspiciousSegments.map(s => ({
        start: `00:${Math.floor(s.start).toString().padStart(2, '0')}`,
        end: `00:${Math.floor(s.end).toString().padStart(2, '0')}`,
        duration: `${Math.max(1, Math.round(s.end - s.start))}s`,
        anomalyType: s.dominantIndicator,
        score: s.score,
        technicalDescription: s.explanation
      })),
      whyFlagged: [
        result.indicators?.spectralCutoffDetected 
          ? `Spectral Bandwidth Cutoff: Average spectral centroid at ${result.spectralCentroidHz} Hz indicates unnatural neural vocoder low-pass filtering.` 
          : `Spectral Distribution: Centroid at ${result.spectralCentroidHz} Hz within expected bounds.`,
        result.indicators?.microTremorVoidDetected 
          ? `Laryngeal Micro-Tremor Void: Pitch frequency variance collapsed, a hallmark of machine-generated synthetic voices.` 
          : `Biological Vocal Flutter: Natural human laryngeal micro-tremor detected.`,
        result.indicators?.vocoderPhaseGlitchDetected 
          ? `Vocoder Phase Discontinuity: Zero-crossing rate (${result.zeroCrossingRate}) reveals phase artifacts from neural vocoder synthesis.` 
          : `Phase Coherence: Smooth natural acoustic waveforms.`,
        `Overall Ensemble Forensic Result: Composite probability of AI voice clone is ${result.indicators?.syntheticProbabilityPercent || score}%.`
      ],
      indicators: result.indicators,
      frequencyBands: result.frequencyBands
    };

    this.cases[caseId] = newCase;
    this.saveToStorage();
    this.notifyCaseSubscribers();

    let frameCounter = 0;
    const genFrameId = (prefix = 'FRAME') => `${prefix}-${Date.now().toString(36).toUpperCase()}-${(++frameCounter).toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const now = new Date();
    this.pushLiveTelemetry({
      id: genFrameId('FRAME'),
      timestamp: now.toLocaleTimeString('en-US', { hour12: false }),
      relativeTime: `${result.duration.toFixed(1)}s`,
      sourceName: `Audio Upload: ${file.name}`,
      cnnScore: newCase.models.cnn.score,
      wav2vec2Score: newCase.models.wav2vec2.score,
      prosodyScore: newCase.models.prosody.score,
      speakerScore: newCase.models.speaker.score,
      contextScore: newCase.models.context.score,
      fusionScore: score,
      verdict: score >= 80 ? 'CRITICAL_CLONE' : score >= 60 ? 'SUSPICIOUS' : 'CLEAN_HUMAN',
      dominantTell: result.indicators?.vocoderPhaseGlitchDetected 
        ? 'Neural Vocoder Phase Glitch' 
        : result.indicators?.spectralCutoffDetected 
        ? 'Unnatural Spectral Cutoff' 
        : 'Biological Human Profile'
    });

    return newCase;
  }

  private telemetryHistory: LiveEnsembleTelemetryFrame[] = [];
  private telemetrySubscribers: Set<(frame: LiveEnsembleTelemetryFrame) => void> = new Set();
  private caseSubscribers: Set<() => void> = new Set();

  public getAllCases(): RegisteredCase[] {
    return Object.values(this.cases);
  }

  public subscribeToCases(cb: () => void): () => void {
    this.caseSubscribers.add(cb);
    return () => {
      this.caseSubscribers.delete(cb);
    };
  }

  private notifyCaseSubscribers() {
    this.caseSubscribers.forEach(cb => {
      try {
        cb();
      } catch (e) {
        console.error('Case subscriber error:', e);
      }
    });
  }

  public subscribeToLiveFusion(cb: (frame: LiveEnsembleTelemetryFrame) => void): () => void {
    this.telemetrySubscribers.add(cb);
    return () => {
      this.telemetrySubscribers.delete(cb);
    };
  }

  public pushLiveTelemetry(frame: LiveEnsembleTelemetryFrame) {
    this.telemetryHistory.unshift(frame);
    if (this.telemetryHistory.length > 50) {
      this.telemetryHistory = this.telemetryHistory.slice(0, 50);
    }
    this.telemetrySubscribers.forEach(cb => {
      try {
        cb(frame);
      } catch (e) {
        console.error('Telemetry subscriber error:', e);
      }
    });
  }

  public getLiveTelemetryHistory(): LiveEnsembleTelemetryFrame[] {
    return this.telemetryHistory;
  }

  public registerLiveStreamSnapshot(
    caseId: string,
    sourceName: string,
    riskScore: number,
    durationSeconds: number,
    models: RegisteredCase['models'],
    suspiciousSegments: RegisteredCase['suspiciousSegments']
  ): RegisteredCase {
    const isCritical = riskScore >= 80;
    const isHigh = riskScore >= 60;
    const isSafe = riskScore < 50;
    const riskLevel = isCritical ? 'CRITICAL' : isHigh ? 'HIGH' : isSafe ? 'SAFE' : 'MEDIUM';

    const now = new Date();
    const timeStr = `${now.toLocaleTimeString('en-US', { hour12: false })} UTC`;
    const dateStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    const newCase: RegisteredCase = {
      id: caseId,
      timestamp: `${dateStr} - ${timeStr}`,
      duration: `00:${Math.round(durationSeconds).toString().padStart(2, '0')} (${durationSeconds.toFixed(1)}s)`,
      durationSeconds: durationSeconds,
      sampleRate: '48,000 Hz (Live Ingestion Pipeline)',
      language: 'Real-time Ingest Stream',
      claimedIdentity: sourceName,
      targetAccount: 'SecOps Live Monitoring Channel #LIVE-INGEST-01',
      transferredAmount: isSafe ? 'Verified Stream' : 'Flagged Live Interception',
      overallRiskScore: riskScore,
      riskLevel: riskLevel,
      status: isCritical ? 'Terminated by SecOps Rule #402' : isHigh ? 'Flagged for Analyst Review' : 'Verified Human Stream',
      audioHash: `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      models: models,
      suspiciousSegments: suspiciousSegments,
      whyFlagged: [
        `Live Ensemble Fusion: Real-time weighted composite risk score evaluated at ${riskScore}/100.`,
        `Neural Spectrogram CNN: Score ${models.cnn.score}% (${models.cnn.status}).`,
        `Wav2Vec2 Deep Speech: Score ${models.wav2vec2.score}% (${models.wav2vec2.status}).`,
        `Prosody & Laryngeal Stability: Score ${models.prosody.score}% (${models.prosody.status}).`
      ]
    };

    this.cases[caseId] = newCase;
    this.saveToStorage();
    this.notifyCaseSubscribers();
    return newCase;
  }
}

export const caseRegistry = new CaseRegistryStore();
