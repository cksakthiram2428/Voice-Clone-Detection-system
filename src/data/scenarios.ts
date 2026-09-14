import { CallScenario } from '../types';

export const SCENARIOS: CallScenario[] = [
  {
    id: 'CALL-2026-8894',
    title: 'Urgent Wire Transfer Authorization (AI Voice Clone Attack)',
    scenarioType: 'CEO_FRAUD_CLONE',
    callerName: 'Arthur Sterling (Cloned Audio)',
    claimedIdentity: 'Arthur Sterling, Chief Executive Officer',
    targetAccount: 'Global Treasury Account #9402-4820',
    transactionAmount: '$4,250,000 USD to Offshore Entity',
    language: 'English (US)',
    accent: 'North American Corporate',
    sampleRateKhz: 48,
    initialRiskScore: 94,
    riskLevel: 'CRITICAL',
    summary: 'High-risk synthetic neural voice generated via commercial diffusion vocoder model. Missing human micro-tremor, synthetic spectral void between 3.8-4.2 kHz, and lack of sub-glottal pressure variation.',
    keyDetectionTells: [
      'Zero micro-tremor in 8–12 Hz physiological band (Machine flatness: 99.4%)',
      'Phase discontinuity detected at phoneme boundary at 00:14 ("wire immediately")',
      'Inorganic harmonic-to-noise ratio: 28.4 dB (Unnaturally pristine studio SNR on VoIP line)',
      'Sub-glottal respiration void: 0 audible inhalations over 42 seconds of rapid instruction'
    ],
    metrics: {
      overallAuthenticityScore: 6,
      cloneRiskScore: 94,
      vocoderArtifactScore: 92,
      phaseDiscontinuity: 88,
      spectralCentroidHz: 2420,
      harmonicToNoiseRatioDb: 28.4,
      pitchContourVariance: 3.2,
      microTremorHz: 0.8,
      jitterPercent: 0.12,
      shimmerPercent: 0.45,
      glottalPulseRegularity: 98.6,
      naturalBreathRatePerMin: 0,
      speechPaceWpm: 168,
      formantMatchF1: 490,
      formantMatchF2: 1720,
      formantMatchF3: 2980,
      enrolledDistanceCosine: 0.62
    },
    enrolledProfile: {
      id: 'VP-EXEC-001',
      personName: 'Arthur Sterling',
      corporateRole: 'Chief Executive Officer',
      department: 'Executive Leadership',
      enrolledDate: '2025-11-14',
      sampleCount: 18,
      sampleDurationSec: 420,
      baselinePitchHz: 114,
      baselineFormants: [580, 1840, 2650],
      baselineHNR: 18.2,
      baselineJitter: 0.88,
      baselineShimmer: 2.40,
      voiceprintHash: 'SHA256:7f4a...9b12e'
    },
    transcripts: [
      {
        id: 't-1',
        timestamp: '00:03',
        seconds: 3,
        speaker: 'Caller',
        text: "Hi Robert, it's Arthur. I'm stepping into the acquisition briefing in Tokyo.",
        isArtifact: false,
        riskContribution: 12
      },
      {
        id: 't-2',
        timestamp: '00:08',
        seconds: 8,
        speaker: 'Caller',
        text: "We need the escrow balance for Project Chimera dispatched before close of business.",
        isArtifact: false,
        riskContribution: 24
      },
      {
        id: 't-3',
        timestamp: '00:14',
        seconds: 14,
        speaker: 'Caller',
        text: "I need you to authorize the four point two five million wire immediately without standard delay.",
        isArtifact: true,
        artifactLabel: 'Phase Discontinuity & Vocoder Glitch',
        riskContribution: 94
      },
      {
        id: 't-4',
        timestamp: '00:21',
        seconds: 21,
        speaker: 'Operator',
        text: 'Understood Mr. Sterling. The compliance threshold requires secondary verbal token confirmation.',
        isArtifact: false,
        riskContribution: 0
      },
      {
        id: 't-5',
        timestamp: '00:27',
        seconds: 27,
        speaker: 'Caller',
        text: "There is no time for the token callback, Robert. The board has approved this directly.",
        isArtifact: true,
        artifactLabel: 'Robotic Pitch Flatness & Zero Respiration',
        riskContribution: 96
      }
    ],
    recommendedSteps: [
      'IMMEDIATELY HOLD WIRE: Do not release funds on verbal authorization',
      'TRIGGER OUT-OF-BAND CALLBACK: Dispatch automated push to enrolled secure hardware token',
      'ESCALATE TO FRAUD DESK: Route audio snippet to Tier-3 forensic audio inspection queue',
      'ENFORCE STEP-UP PHONETIC CHALLENGE: Request caller speak dynamic 6-digit phonetic seed'
    ]
  },
  {
    id: 'CALL-2026-8895',
    title: 'Commercial Account Wire Verification (Authentic Client)',
    scenarioType: 'GENUINE_CUSTOMER_WIRE',
    callerName: 'Elena Rostova (Authentic Voice)',
    claimedIdentity: 'Elena Rostova, Managing Director, Helios Logistics',
    targetAccount: 'Commercial Operations #1104-9844',
    transactionAmount: '$680,000 USD Payroll Settlement',
    language: 'English (UK / Eastern European Accent)',
    accent: 'Bilingual Slavic/British',
    sampleRateKhz: 48,
    initialRiskScore: 12,
    riskLevel: 'LOW',
    summary: 'Voice matches enrolled biometric fingerprint with high fidelity (0.97 cosine). Natural vocal tract resonances F1-F3, organic breath intake cycles, and expected pitch modulation observed.',
    keyDetectionTells: [
      'Natural human laryngeal jitter (0.84%) and micro-tremor (9.4 Hz)',
      'Acoustic breath pulses detected at 4.2s intervals in harmony with sentence pacing',
      'Enrolled formant congruence: F1 (540Hz), F2 (1790Hz), F3 (2710Hz) within 1.8% variance',
      'Telephony codec artifact profile matches standard mobile VoLTE channel'
    ],
    metrics: {
      overallAuthenticityScore: 92,
      cloneRiskScore: 8,
      vocoderArtifactScore: 6,
      phaseDiscontinuity: 9,
      spectralCentroidHz: 1820,
      harmonicToNoiseRatioDb: 17.6,
      pitchContourVariance: 14.6,
      microTremorHz: 9.6,
      jitterPercent: 0.84,
      shimmerPercent: 2.15,
      glottalPulseRegularity: 74.2,
      naturalBreathRatePerMin: 15,
      speechPaceWpm: 134,
      formantMatchF1: 542,
      formantMatchF2: 1785,
      formantMatchF3: 2715,
      enrolledDistanceCosine: 0.97
    },
    enrolledProfile: {
      id: 'VP-COMM-442',
      personName: 'Elena Rostova',
      corporateRole: 'Managing Director',
      department: 'Helios Logistics Group',
      enrolledDate: '2026-01-20',
      sampleCount: 12,
      sampleDurationSec: 280,
      baselinePitchHz: 198,
      baselineFormants: [540, 1790, 2710],
      baselineHNR: 17.8,
      baselineJitter: 0.82,
      baselineShimmer: 2.10,
      voiceprintHash: 'SHA256:3e8c...1a94f'
    },
    transcripts: [
      {
        id: 't-10',
        timestamp: '00:02',
        seconds: 2,
        speaker: 'Caller',
        text: 'Good morning, this is Elena Rostova calling from Helios regarding our weekly payroll batch.',
        isArtifact: false,
        riskContribution: 8
      },
      {
        id: 't-11',
        timestamp: '00:09',
        seconds: 9,
        speaker: 'Operator',
        text: 'Hello Ms. Rostova, reviewing your transmission #HL-982. Authenticating voice channel.',
        isArtifact: false,
        riskContribution: 0
      },
      {
        id: 't-12',
        timestamp: '00:15',
        seconds: 15,
        speaker: 'Caller',
        text: 'Yes, we had an overtime adjustment on the Rotterdam terminal workers so the total is six-eighty.',
        isArtifact: false,
        riskContribution: 9
      }
    ],
    recommendedSteps: [
      'VOICE BIOMETRIC CONFIRMED: Proceed with standard approval authorization',
      'LOG BIOMETRIC CONFIDENCE: Record 92% authenticity certificate to transaction ledger',
      'OPTIONAL STEP-UP: Request standard SMS OTP if policy requires dual-factor'
    ]
  },
  {
    id: 'CALL-2026-8896',
    title: 'Enterprise IT Helpdesk MFA Reset Request (Real-Time Neural TTS Attack)',
    scenarioType: 'HELPDESK_MFA_BYPASS',
    callerName: 'David Chen (Impersonation Attack)',
    claimedIdentity: 'David Chen, Lead Infrastructure Engineer',
    targetAccount: 'Active Directory / Okta SSO Admin Root',
    transactionAmount: 'Root Privileged Access Token',
    language: 'English (US)',
    accent: 'General American Tech',
    sampleRateKhz: 48,
    initialRiskScore: 89,
    riskLevel: 'HIGH',
    summary: 'Caller utilizing low-latency real-time voice conversion (RVC) overlay. While pitch contour approximates human speech, spectral coherence reveals phase cancellation in the 2.4-3.1 kHz band and jitter suppression.',
    keyDetectionTells: [
      'Neural speech model synthesis latency gap detected (180ms audio buffer discontinuity)',
      'Sub-band acoustic leakage: Synthetic vocoder aliasing near Nyquist limit',
      'Missing physiological glottal dampening on plosive consonants [p, t, k]',
      'Biometric enrolled distanceCosine 0.68 vs genuine David Chen record'
    ],
    metrics: {
      overallAuthenticityScore: 14,
      cloneRiskScore: 89,
      vocoderArtifactScore: 86,
      phaseDiscontinuity: 82,
      spectralCentroidHz: 2190,
      harmonicToNoiseRatioDb: 24.1,
      pitchContourVariance: 4.8,
      microTremorHz: 2.1,
      jitterPercent: 0.18,
      shimmerPercent: 0.72,
      glottalPulseRegularity: 96.2,
      naturalBreathRatePerMin: 2,
      speechPaceWpm: 152,
      formantMatchF1: 480,
      formantMatchF2: 1610,
      formantMatchF3: 2840,
      enrolledDistanceCosine: 0.68
    },
    enrolledProfile: {
      id: 'VP-ENG-089',
      personName: 'David Chen',
      corporateRole: 'Lead Infrastructure Engineer',
      department: 'Cloud Platform Engineering',
      enrolledDate: '2025-08-12',
      sampleCount: 24,
      sampleDurationSec: 510,
      baselinePitchHz: 128,
      baselineFormants: [520, 1710, 2600],
      baselineHNR: 19.1,
      baselineJitter: 0.76,
      baselineShimmer: 2.25,
      voiceprintHash: 'SHA256:1a5c...8f31b'
    },
    transcripts: [
      {
        id: 't-20',
        timestamp: '00:04',
        seconds: 4,
        speaker: 'Caller',
        text: 'Hey support desk, my Yubikey was damaged during transit in the airport.',
        isArtifact: false,
        riskContribution: 22
      },
      {
        id: 't-21',
        timestamp: '00:11',
        seconds: 11,
        speaker: 'Caller',
        text: 'I have an outage on the kubernetes cluster, can you temporarily bind an SMS bypass to my backup number?',
        isArtifact: true,
        artifactLabel: 'Real-Time Voice Conversion Sub-Band Aliasing',
        riskContribution: 89
      },
      {
        id: 't-22',
        timestamp: '00:19',
        seconds: 19,
        speaker: 'Operator',
        text: 'Hold on David, system is analyzing voice integrity flags for privileged credential modification.',
        isArtifact: false,
        riskContribution: 0
      }
    ],
    recommendedSteps: [
      'LOCK CREDENTIAL MODIFICATION: Prevent SMS or password reset on administrative accounts',
      'REQUIRE HARDWARE FIDO2 CHALLENGE: Direct user to certified physical provisioning station',
      'ALERT CISO INCIDENT RESPONSE: Trigger automated SecOps ticket for credential harvest attempt'
    ]
  },
  {
    id: 'CALL-2026-IN99',
    title: 'Commercial RTGS Authorization (Multilingual AI Clone - ₹10,00,000)',
    scenarioType: 'INDIAN_BANKING_FRAUD',
    callerName: 'Rajesh Sundaram (Cloned Audio)',
    claimedIdentity: 'Rajesh Sundaram, Chief Financial Officer',
    targetAccount: 'Enterprise Current Account #8819-2041',
    transactionAmount: '₹10,00,000 INR Immediate RTGS/NEFT',
    language: 'Tamil / Hindi / English (Multilingual)',
    accent: 'South Indian / Pan-Indian Corporate',
    sampleRateKhz: 48,
    initialRiskScore: 91,
    riskLevel: 'CRITICAL',
    summary: 'High-risk neural clone attacking commercial banking channel. Multi-model ensemble detects spectral anomalies in retroflex consonant bands, robotic pitch flattening, and context-aware trigger on immediate ₹10,00,000 transfer.',
    keyDetectionTells: [
      'Context-Aware Threat: Semantic trigger on "Please transfer ₹10,00,000 immediately"',
      'Spectral Anomaly (94%): Phase discontinuity on retroflex phonemes in 3.8-4.2 kHz band',
      'Wav2Vec2 Deep Speech Embedding Inconsistency (88% mismatch with enrolled CFO vault)',
      'Prosody Model Flatness: Absence of natural human micro-tremor (0.9 Hz vs 9.4 Hz baseline)'
    ],
    metrics: {
      overallAuthenticityScore: 9,
      cloneRiskScore: 91,
      vocoderArtifactScore: 94,
      phaseDiscontinuity: 89,
      spectralCentroidHz: 2380,
      harmonicToNoiseRatioDb: 27.2,
      pitchContourVariance: 3.4,
      microTremorHz: 0.9,
      jitterPercent: 0.14,
      shimmerPercent: 0.48,
      glottalPulseRegularity: 98.2,
      naturalBreathRatePerMin: 1,
      speechPaceWpm: 162,
      formantMatchF1: 495,
      formantMatchF2: 1690,
      formantMatchF3: 2920,
      enrolledDistanceCosine: 0.64
    },
    enrolledProfile: {
      id: 'VP-IND-102',
      personName: 'Rajesh Sundaram',
      corporateRole: 'Chief Financial Officer',
      department: 'Corporate Treasury',
      enrolledDate: '2026-02-10',
      sampleCount: 22,
      sampleDurationSec: 460,
      baselinePitchHz: 122,
      baselineFormants: [540, 1780, 2690],
      baselineHNR: 18.6,
      baselineJitter: 0.85,
      baselineShimmer: 2.30,
      voiceprintHash: 'SHA256:4b91...8c30f'
    },
    transcripts: [
      {
        id: 't-in-1',
        timestamp: '00:03',
        seconds: 3,
        speaker: 'Caller',
        text: 'வணக்கம் (Vanakkam), Rajesh here. I am stepping out of the Bangalore quarterly board meeting.',
        isArtifact: false,
        riskContribution: 15
      },
      {
        id: 't-in-2',
        timestamp: '00:10',
        seconds: 10,
        speaker: 'Caller',
        text: 'Please transfer ₹10,00,000 immediately to the supplier account.',
        isArtifact: true,
        artifactLabel: 'Context-Aware Sensitive Action: Immediate ₹10,00,000 Transfer Trigger',
        riskContribution: 91
      },
      {
        id: 't-in-3',
        timestamp: '00:17',
        seconds: 17,
        speaker: 'Operator',
        text: 'Namaste Mr. Sundaram. System has flagged this ₹10,00,000 transaction. High-risk voice clone alert triggered.',
        isArtifact: false,
        riskContribution: 0
      },
      {
        id: 't-in-4',
        timestamp: '00:23',
        seconds: 23,
        speaker: 'Caller',
        text: 'नमस्ते, please approve it now! There is no time for phonetic token callback.',
        isArtifact: true,
        artifactLabel: 'Diffusion Vocoder Glitch & Robotic Prosody Flatness',
        riskContribution: 93
      }
    ],
    recommendedSteps: [
      'FREEZE ₹10,00,000 RTGS/NEFT GATEWAY: Immediate outbound hold',
      'TRIGGER DYNAMIC PHONETIC CHALLENGE: Challenge caller with randomized Tamil/Hindi/English token seed',
      'BROADCAST MULTI-CHANNEL SECOPS ALERT: Send carrier SMS and automated SIEM webhook dispatch',
      'NOTIFY FRAUD DESK: Forward 48kHz audio snippet and spectrograph for forensic evidence review'
    ]
  }
];
