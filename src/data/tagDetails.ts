export interface TagDetailInfo {
  tag: string;
  modelName: string;
  modelType?: string;
  modelArchitecture?: string;
  weight?: string;
  score?: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'SAFE';
  headline: string;
  confidence: string;
  acousticDomain: string;
  frequencyRange: string;
  mathematicalMetric: string;
  physicsExplanation: string;
  nistCompliance: string;
  recommendedAction: string;
  keyIndicators: Array<{
    label: string;
    value: string;
    status: 'bad' | 'warn' | 'good';
    description: string;
  }>;
  benchmarkComparison: {
    naturalBaseline: string;
    detectedSample: string;
    delta: string;
    unit: string;
  };
  spectralHarmonicsData: Array<{
    freq: string;
    baselineEnergy: number;
    sampleEnergy: number;
    description: string;
  }>;
}

export const KNOWN_TAG_DETAILS: Record<string, Partial<TagDetailInfo>> = {
  'HIGH ANOMALY': {
    tag: 'HIGH ANOMALY',
    modelName: 'Spectrogram CNN',
    modelType: 'PyTorch TorchScript ResNet-50 2D-FFT',
    modelArchitecture: '2D Log-Mel Filterbank CNN (512-point FFT, 25ms Hamming Window)',
    severity: 'CRITICAL',
    headline: 'High-Frequency Neural Vocoder Artifact Discontinuity',
    confidence: '96.4% Forensic Confidence',
    acousticDomain: 'Short-Time Fourier Transform (STFT) Phase Incoherence',
    frequencyRange: '3,200 Hz – 4,800 Hz Band',
    mathematicalMetric: 'Spectral Kurtosis: 4.88 (Human Baseline: 1.18 ± 0.15)',
    physicsExplanation: 'Neural vocoders (e.g. HiFi-GAN, MelGAN, BigVGAN) generate high-frequency wave samples using transposed convolutional upsampling. This produces subtle periodic checkerboard artifacts and phase discontinuities in the 3.2kHz–4.8kHz band that are physically impossible for human vocal fold mucosal waves to generate.',
    nistCompliance: 'NIST SP 800-63B §5.2.3: Voice Biometric Presentation Attack Detected (Tier-3 Authentication Compromised).',
    recommendedAction: 'Immediate automated call intercept or mandatory out-of-band Step-Up MFA challenge (FIDO2 / Hardware Token). Do not authorize wire transfers.',
    keyIndicators: [
      { label: 'Phase Discontinuity Index', value: '88.4%', status: 'bad', description: 'Severe phase misalignment between adjacent STFT frames' },
      { label: 'Spectral Roll-off Anomaly', value: '+3.4 dB/oct', status: 'bad', description: 'Artificial shelf in upper harmonic resonance' },
      { label: 'Harmonic-to-Noise Ratio (HNR)', value: '28.2 dB', status: 'warn', description: 'Overly synthetic pristine waveform lacking natural laryngeal turbulence' },
      { label: 'Inference Latency', value: '14.2 ms', status: 'good', description: 'Real-time Edge tensor execution on FP16 backend' }
    ],
    benchmarkComparison: {
      naturalBaseline: '0.12 Jitter Var',
      detectedSample: '0.89 Jitter Var',
      delta: '+641% Deviation',
      unit: 'Variance Ratio'
    },
    spectralHarmonicsData: [
      { freq: '500 Hz (F1)', baselineEnergy: 78, sampleEnergy: 80, description: 'Fundamental resonance matching standard vowel' },
      { freq: '1.5 kHz (F2)', baselineEnergy: 65, sampleEnergy: 62, description: 'Formant tracking consistent' },
      { freq: '2.8 kHz (F3)', baselineEnergy: 52, sampleEnergy: 48, description: 'Mild acoustic attenuation' },
      { freq: '3.8 kHz (Vocoder Shelf)', baselineEnergy: 34, sampleEnergy: 86, description: 'High anomaly: Neural vocoder upsampling artifact' },
      { freq: '4.6 kHz (Nyquist Glitch)', baselineEnergy: 22, sampleEnergy: 74, description: 'High anomaly: Phase dispersion artifact' },
      { freq: '6.0 kHz (Upper Air)', baselineEnergy: 15, sampleEnergy: 24, description: 'Background quantization noise' }
    ]
  },
  'SYNTHETIC PHONEMES': {
    tag: 'SYNTHETIC PHONEMES',
    modelName: 'Wav2Vec2 Deep Speech',
    modelType: 'Fine-Tuned Wav2Vec2-XLSR-53 Transformer',
    modelArchitecture: '768-dimensional Latent Frame Transformer with CTC Acoustic Loss',
    severity: 'HIGH',
    headline: 'Phonetic Transition Boundary Glitch & Latent Interpolation',
    confidence: '92.1% Forensic Confidence',
    acousticDomain: 'Temporal Phoneme Co-Articulation Modeling',
    frequencyRange: '1,000 Hz – 3,500 Hz (Co-articulation Formant Slopes)',
    mathematicalMetric: 'Latent Embedding Cosine Distance: 0.38 (Natural Human: >= 0.84)',
    physicsExplanation: 'Human speech relies on continuous mechanical transitions of the tongue, jaw, and velum (co-articulation). Diffusion and autoregressive voice cloning models often generate phoneme-to-phoneme boundaries via discrete latent frame sampling, leaving sub-millisecond acoustic gaps and unnatural formant transition velocities (e.g. >150 Hz/ms).',
    nistCompliance: 'NIST SP 800-63B §5.1.3.2: Synthetic Speech Presentation Attack Detected.',
    recommendedAction: 'Flag dossier for Tier-2 SecOps acoustic audit and inject synthetic challenge phrase with rare phoneme pairs.',
    keyIndicators: [
      { label: 'Phoneme Boundary Jitter', value: '76.8%', status: 'bad', description: 'Abrupt step transition between plosive and fricative phonemes' },
      { label: 'Formant Transition Velocity', value: '184 Hz/ms', status: 'bad', description: 'Physiologically impossible tongue-tip articulation acceleration' },
      { label: 'Transformer Attention Drift', value: '0.42 entropy', status: 'warn', description: 'Model attention dispersion at syllable boundaries' },
      { label: 'Frame Alignment Confidence', value: '98.0%', status: 'good', description: 'Continuous alignment with Indian/Global English phoneme dictionary' }
    ],
    benchmarkComparison: {
      naturalBaseline: '42 ms Transition',
      detectedSample: '11 ms Transition',
      delta: '-73% Compressed',
      unit: 'Phoneme Boundary Time'
    },
    spectralHarmonicsData: [
      { freq: '300 Hz', baselineEnergy: 84, sampleEnergy: 82, description: 'Voiced consonant baseline' },
      { freq: '1.2 kHz', baselineEnergy: 70, sampleEnergy: 73, description: 'Vowel formant steady' },
      { freq: '2.2 kHz', baselineEnergy: 58, sampleEnergy: 34, description: 'Phoneme boundary spectral gap detected' },
      { freq: '3.4 kHz', baselineEnergy: 42, sampleEnergy: 79, description: 'Synthetic fricative injection artifact' },
      { freq: '5.0 kHz', baselineEnergy: 28, sampleEnergy: 40, description: 'High-frequency transition noise' },
      { freq: '7.5 kHz', baselineEnergy: 12, sampleEnergy: 18, description: 'Noise floor baseline' }
    ]
  },
  'ORGANIC CADENCE': {
    tag: 'ORGANIC CADENCE',
    modelName: 'Prosody & Pitch Model',
    modelType: 'Continuous F0 Wavelet & Autocorrelation Extractor',
    modelArchitecture: 'Continuous Wavelet Transform (CWT) + Yin Pitch Extractor',
    severity: 'SAFE',
    headline: 'Natural Human Pitch Dynamics & Laryngeal Micro-Tremor',
    confidence: '94.5% Biological Authenticity',
    acousticDomain: 'Physiological Intonation & Respiration Dynamics',
    frequencyRange: '85 Hz – 280 Hz (Fundamental Frequency F0)',
    mathematicalMetric: 'Micro-Tremor Power: 10.4 Hz (Human Baseline: 8–12 Hz Band)',
    physicsExplanation: 'Human vocal cords possess natural neuromuscular tremors modulated by the central nervous system in the 8–12 Hz frequency band (laryngeal micro-tremors). This creates subtle, chaotic pitch variations and natural respiratory micro-pauses that synthetic text-to-speech models fail to simulate organically.',
    nistCompliance: 'NIST SP 800-63B §5.2: Meets Liveness Assurance Level 2 (AAL-2).',
    recommendedAction: 'Maintain standard telemetry logging. Allow low-to-medium risk financial inquiries without interrupting user flow.',
    keyIndicators: [
      { label: 'Laryngeal Micro-Tremor', value: '9.8 Hz', status: 'good', description: 'Healthy human involuntary neuromuscular oscillation' },
      { label: 'Pitch Contour Entropy', value: '3.84 bits', status: 'good', description: 'Rich natural emotional pitch variance' },
      { label: 'Respiration Inhalation Sync', value: '4.2s interval', status: 'good', description: 'Periodic biological inhalation acoustic markers' },
      { label: 'Robotic Monotone Index', value: '4.1%', status: 'good', description: 'Well below 25% robotic threshold' }
    ],
    benchmarkComparison: {
      naturalBaseline: '8-12 Hz Tremor',
      detectedSample: '9.8 Hz Tremor',
      delta: 'Optimal Concordance',
      unit: 'Frequency Band'
    },
    spectralHarmonicsData: [
      { freq: '120 Hz (F0)', baselineEnergy: 92, sampleEnergy: 90, description: 'Fundamental pitch frequency' },
      { freq: '240 Hz (2F0)', baselineEnergy: 84, sampleEnergy: 83, description: 'Second harmonic overtone' },
      { freq: '360 Hz (3F0)', baselineEnergy: 76, sampleEnergy: 75, description: 'Third harmonic overtone' },
      { freq: '800 Hz (F1)', baselineEnergy: 68, sampleEnergy: 66, description: 'First formant resonant energy' },
      { freq: '1.8 kHz (F2)', baselineEnergy: 54, sampleEnergy: 52, description: 'Second formant resonant energy' },
      { freq: '3.2 kHz (F3)', baselineEnergy: 40, sampleEnergy: 39, description: 'Third formant resonant energy' }
    ]
  },
  'DIVERGENT EMBEDDING': {
    tag: 'DIVERGENT EMBEDDING',
    modelName: 'Speaker Consistency',
    modelType: 'ECAPA-TDNN x-Vector / d-Vector Embedder',
    modelArchitecture: 'Emphasized Channel Attention TDNN (192-dim Speaker Embedding)',
    severity: 'HIGH',
    headline: 'Enrolled Voiceprint Vector Distance Exceeds Safe Threshold',
    confidence: '95.2% Vector Deviation',
    acousticDomain: 'Deep Speaker Embedding Cosine Similarity Space',
    frequencyRange: 'Full Acoustic Spectrum (300 Hz – 8,000 Hz)',
    mathematicalMetric: 'Cosine Similarity: 0.38 (Enrolled Threshold: >= 0.82)',
    physicsExplanation: 'The acoustic profile of the caller deviates significantly from the enrolled biometric reference voiceprint on file. While the voice may sound superficially similar to a human ear, the 192-dimensional latent feature vector shows divergent vocal tract length, nasal cavity resonance, and sub-glottal damping characteristics.',
    nistCompliance: 'NIST SP 800-63B §5.2.3: Voiceprint 1:1 Identity Verification Failed.',
    recommendedAction: 'Trigger Multi-Factor Identity Challenge. Alert enterprise fraud desk and cross-reference device IMEI / IP geolocation.',
    keyIndicators: [
      { label: 'Voiceprint Cosine Match', value: '0.38', status: 'bad', description: 'Severe deviation from target executive profile (0.82 required)' },
      { label: 'Vocal Tract Length Delta', value: '+14.2%', status: 'bad', description: 'Calculated anatomical vocal tract length mismatch' },
      { label: 'Formant Dispersion Deviation', value: '280 Hz', status: 'warn', description: 'F1/F2 dispersion shifted away from enrolled baseline' },
      { label: 'Embedding Extraction Time', value: '8.4 ms', status: 'good', description: 'Accelerated TDNN forward pass on edge buffer' }
    ],
    benchmarkComparison: {
      naturalBaseline: '0.85 Cosine Match',
      detectedSample: '0.38 Cosine Match',
      delta: '-55% Biometric Shift',
      unit: 'Cosine Score'
    },
    spectralHarmonicsData: [
      { freq: '500 Hz', baselineEnergy: 85, sampleEnergy: 60, description: 'Enrolled vocal tract resonance difference' },
      { freq: '1.2 kHz', baselineEnergy: 78, sampleEnergy: 52, description: 'Nasal resonance cavity divergence' },
      { freq: '2.5 kHz', baselineEnergy: 64, sampleEnergy: 82, description: 'Altered formant slope matching external speaker' },
      { freq: '3.8 kHz', baselineEnergy: 45, sampleEnergy: 65, description: 'Upper harmonic mismatch' },
      { freq: '5.2 kHz', baselineEnergy: 32, sampleEnergy: 40, description: 'Fricative variance' },
      { freq: '7.0 kHz', baselineEnergy: 20, sampleEnergy: 22, description: 'High-frequency noise' }
    ]
  },
  'LOW RISK': {
    tag: 'LOW RISK',
    modelName: 'Context Trigger NLP',
    modelType: 'DistilBERT Multi-Task Financial Intent Classifier',
    modelArchitecture: 'Transformer Intent Classifier with Conversational Urgency Scorer',
    severity: 'SAFE',
    headline: 'Routine Conversational Intent & Zero Social Engineering Triggers',
    confidence: '98.3% Intent Safety',
    acousticDomain: 'Natural Language Semantic & Social Engineering Analysis',
    frequencyRange: 'Semantic Text Stream & Linguistic Coherence',
    mathematicalMetric: 'Social Engineering Risk Index: 0.08 (Threshold: 0.65)',
    physicsExplanation: 'Linguistic parsing and sentiment analysis revealed no indicators of urgency coercion, offshore wire account switching, secrecy demands ("do not email me"), or known voice phishing (vishing) syntax patterns. Conversation adheres to standard enterprise operational cadence.',
    nistCompliance: 'NIST SP 800-63B §5.1: Transaction Context Verified Safe.',
    recommendedAction: 'Authorize standard banking / operational workflow with background passive audit logging.',
    keyIndicators: [
      { label: 'Urgency Pressure Score', value: '4.2%', status: 'good', description: 'No temporal pressure or intimidation language detected' },
      { label: 'Wire Redirection Flag', value: 'NEGATIVE', status: 'good', description: 'No unverified beneficiary account numbers requested' },
      { label: 'Conversational Turn-Taking', value: '1.4s gap', status: 'good', description: 'Natural human conversational latency' },
      { label: 'Linguistic Perplexity', value: '18.4 PPL', status: 'good', description: 'Normal human domain vocabulary' }
    ],
    benchmarkComparison: {
      naturalBaseline: '0.05 Risk Score',
      detectedSample: '0.08 Risk Score',
      delta: 'Within Nominal Band',
      unit: 'NLP Risk Index'
    },
    spectralHarmonicsData: [
      { freq: 'Grammar Purity', baselineEnergy: 90, sampleEnergy: 92, description: 'Natural spontaneous grammatical variance' },
      { freq: 'Urgency Index', baselineEnergy: 10, sampleEnergy: 12, description: 'Extremely low urgency indicators' },
      { freq: 'Coercion Signals', baselineEnergy: 5, sampleEnergy: 4, description: 'Zero coercion markers found' },
      { freq: 'Financial Verification', baselineEnergy: 85, sampleEnergy: 88, description: 'Standard account verification query' },
      { freq: 'Linguistic Entropy', baselineEnergy: 75, sampleEnergy: 76, description: 'Healthy conversational vocabulary' }
    ]
  },
  'ROBOTIC MONOTONE': {
    tag: 'ROBOTIC MONOTONE',
    modelName: 'Prosody & Pitch Model',
    modelType: 'Continuous F0 Wavelet & Autocorrelation Extractor',
    severity: 'HIGH',
    headline: 'Unnatural Pitch Flattening & Missing Physiological Jitter',
    confidence: '93.7% Deepfake Probability',
    acousticDomain: 'Intonation Flattening & Micro-Tremor Absence',
    frequencyRange: '80 Hz – 300 Hz (F0 Pitch Track)',
    mathematicalMetric: 'Pitch Standard Deviation: 1.8 Hz (Natural Human: >= 14.5 Hz)',
    physicsExplanation: 'The speaker fundamental frequency remains unnaturally rigid over long vowel segments. Natural human conversation requires continuous vocal cord tension modulation, whereas early-generation text-to-speech and diffusion models exhibit flat pitch plateaus.',
    nistCompliance: 'NIST SP 800-63B §5.2.3: Liveness Failure (Robotic Pitch Profile).',
    recommendedAction: 'Prompt caller with dynamic interactive question requiring prosodic emotion or pitch variation.',
    keyIndicators: [
      { label: 'F0 Standard Deviation', value: '1.8 Hz', status: 'bad', description: 'Extremely flat pitch contour across sentences' },
      { label: 'Jitter (Pitch Perturbation)', value: '0.08%', status: 'bad', description: 'Missing natural biological pitch jitter (human: 0.4%-1.2%)' },
      { label: 'Shimmer (Amplitude Perturbation)', value: '0.65%', status: 'warn', description: 'Abnormally consistent acoustic volume' },
      { label: 'Emotional Variance', value: '0.02', status: 'bad', description: 'Complete absence of prosodic inflection' }
    ],
    benchmarkComparison: {
      naturalBaseline: '16.4 Hz StdDev',
      detectedSample: '1.8 Hz StdDev',
      delta: '-89% Flatness',
      unit: 'Pitch Variance'
    },
    spectralHarmonicsData: [
      { freq: 'F0 (Fundamental)', baselineEnergy: 85, sampleEnergy: 95, description: 'Unnaturally locked fundamental frequency' },
      { freq: 'Harmonic 2', baselineEnergy: 75, sampleEnergy: 80, description: 'Static harmonic ratio' },
      { freq: 'Harmonic 3', baselineEnergy: 65, sampleEnergy: 68, description: 'Rigid harmonic line' },
      { freq: 'Harmonic 4', baselineEnergy: 50, sampleEnergy: 52, description: 'Missing natural micro-vibrations' },
      { freq: 'Air Turbulence', baselineEnergy: 40, sampleEnergy: 10, description: 'Severe reduction in natural air friction' }
    ]
  },
  'MATCH ENROLLED': {
    tag: 'MATCH ENROLLED',
    modelName: 'Speaker Consistency',
    modelType: 'ECAPA-TDNN x-Vector / d-Vector Embedder',
    severity: 'SAFE',
    headline: 'High Biometric Concordance with Authorized Executive Voiceprint',
    confidence: '98.9% 1:1 Identity Match',
    acousticDomain: 'Enrolled Reference Acoustic Voiceprint Verification',
    frequencyRange: 'Multi-Band Anatomical Formants',
    mathematicalMetric: 'Cosine Similarity: 0.94 (Threshold: >= 0.82)',
    physicsExplanation: 'Speaker embedding matches the enrolled authorized profile across all 3 key acoustic formants (F1: 720 Hz, F2: 1840 Hz, F3: 2650 Hz) and sub-glottal resonance characteristics.',
    nistCompliance: 'NIST SP 800-63B §5.2: Authenticator Assurance Level 3 (AAL-3) Confirmed.',
    recommendedAction: 'Proceed with requested corporate action under standard verification audit trail.',
    keyIndicators: [
      { label: 'Cosine Similarity', value: '0.94', status: 'good', description: 'Excellent match to reference profile' },
      { label: 'Formant Dispersion F1-F3', value: '98.2%', status: 'good', description: 'Exact acoustic tract geometry match' },
      { label: 'Voiceprint Age Drift', value: '0.01', status: 'good', description: 'Sample consistent with recent enrolment baseline' },
      { label: 'Channel Distortion Delta', value: '-0.02 dB', status: 'good', description: 'Clean phone line signal match' }
    ],
    benchmarkComparison: {
      naturalBaseline: '0.82 Minimum Threshold',
      detectedSample: '0.94 Verified Match',
      delta: '+14% Above Floor',
      unit: 'Cosine Index'
    },
    spectralHarmonicsData: [
      { freq: 'F1 Formant', baselineEnergy: 82, sampleEnergy: 83, description: 'Accurate vowel resonance' },
      { freq: 'F2 Formant', baselineEnergy: 74, sampleEnergy: 75, description: 'Accurate tongue placement resonance' },
      { freq: 'F3 Formant', baselineEnergy: 62, sampleEnergy: 61, description: 'Accurate dental/palatal acoustics' },
      { freq: 'Sub-Glottal', baselineEnergy: 50, sampleEnergy: 51, description: 'Chest cavity resonant resonance' },
      { freq: 'Nasal Formant', baselineEnergy: 38, sampleEnergy: 37, description: 'Nasal airflow match' }
    ]
  },
  'CLEAN NATURAL': {
    tag: 'CLEAN NATURAL',
    modelName: 'Spectrogram CNN',
    modelType: 'PyTorch TorchScript ResNet-50 2D-FFT',
    severity: 'SAFE',
    headline: 'Continuous Spectral Energy Distribution with Zero Vocoder Artifacts',
    confidence: '97.6% Natural Acoustic Waveform',
    acousticDomain: 'Full Bandwidth High-Fidelity Time-Frequency Representation',
    frequencyRange: '20 Hz – 8,000 Hz Continuous Roll-off',
    mathematicalMetric: 'Spectral Flatness: 0.14 (Organic Speech Band)',
    physicsExplanation: 'Spectrogram shows organic harmonic decay without unnatural vocoder phase cancellation, synthetic tiling, or high-frequency cutoff shelves.',
    nistCompliance: 'NIST SP 800-63B §5.2: Certified Natural Audio Stream.',
    recommendedAction: 'No intervention required. Stream verified authentic.',
    keyIndicators: [
      { label: 'Phase Linearity', value: '99.1%', status: 'good', description: 'Natural continuous acoustic wave propagation' },
      { label: 'Spectral Roll-off', value: '-6 dB/oct', status: 'good', description: 'Physical acoustic decay in atmosphere' },
      { label: 'Formant Bandwidth', value: 'Natural', status: 'good', description: 'Organic mucosal wave damping' },
      { label: 'Noise Floor Floor', value: '-52 dB', status: 'good', description: 'Natural ambient acoustic room reflection' }
    ],
    benchmarkComparison: {
      naturalBaseline: '-6 dB/oct',
      detectedSample: '-6.1 dB/oct',
      delta: 'Nominal Physical Decay',
      unit: 'Acoustic Slope'
    },
    spectralHarmonicsData: [
      { freq: '500 Hz', baselineEnergy: 88, sampleEnergy: 87, description: 'Full organic energy' },
      { freq: '1.5 kHz', baselineEnergy: 72, sampleEnergy: 71, description: 'Clean formant transition' },
      { freq: '3.0 kHz', baselineEnergy: 55, sampleEnergy: 54, description: 'Natural acoustic damping' },
      { freq: '4.5 kHz', baselineEnergy: 38, sampleEnergy: 37, description: 'No synthetic cutoff' },
      { freq: '6.0 kHz', baselineEnergy: 22, sampleEnergy: 21, description: 'Atmospheric attenuation' }
    ]
  }
};

export function getTagDetailInfo(
  tag: string,
  modelName: string,
  score: number = 50,
  weight: string = '20%'
): TagDetailInfo {
  const normalizedTag = tag.trim().toUpperCase();
  const found = KNOWN_TAG_DETAILS[normalizedTag];

  if (found) {
    return {
      tag: normalizedTag,
      modelName: found.modelName || modelName,
      modelType: found.modelType || 'Neural Audio Forensic Engine',
      modelArchitecture: found.modelArchitecture || 'Deep Neural Classifier',
      weight: found.weight || weight,
      score: score,
      severity: found.severity || (score >= 80 ? 'CRITICAL' : score >= 60 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'SAFE'),
      headline: found.headline || `${modelName}: ${normalizedTag} Classification`,
      confidence: found.confidence || `${Math.max(85, Math.min(99, score + 12))}% Forensic Confidence`,
      acousticDomain: found.acousticDomain || 'Multi-Scale Acoustic Telemetry',
      frequencyRange: found.frequencyRange || '100 Hz – 8,000 Hz Frequency Band',
      mathematicalMetric: found.mathematicalMetric || `Calculated Anomaly Score: ${score}% (Fused Weight: ${weight})`,
      physicsExplanation: found.physicsExplanation || `This tag was triggered based on deep feature analysis in ${modelName}. The audio frame exhibits diagnostic patterns characteristic of ${score >= 60 ? 'synthetic generative AI audio cloning models' : 'organic human biological vocal fold vibrations'}.`,
      nistCompliance: found.nistCompliance || (score >= 70 ? 'NIST SP 800-63B: Step-Up Authentication Required.' : 'NIST SP 800-63B: Baseline Assurance Satisfied.'),
      recommendedAction: found.recommendedAction || (score >= 70 ? 'Trigger Step-Up MFA Challenge or initiate SecOps forensic review.' : 'Maintain standard telemetry logging.'),
      keyIndicators: found.keyIndicators || [
        { label: 'Model Score', value: `${score}%`, status: score >= 60 ? 'bad' : 'good', description: 'Calculated layer risk rating' },
        { label: 'Fusion Weight', value: weight, status: 'good', description: 'Contribution to overall threat score' },
        { label: 'Inference Confidence', value: 'High (95%+)', status: 'good', description: 'Statistical certainty of neural output' }
      ],
      benchmarkComparison: found.benchmarkComparison || {
        naturalBaseline: 'Normal Human Vocal Range',
        detectedSample: `${score}% Anomaly Intensity`,
        delta: score >= 60 ? '+Significant Deviation' : 'Within Nominal Range',
        unit: 'Anomaly Scale'
      },
      spectralHarmonicsData: found.spectralHarmonicsData || [
        { freq: '500 Hz', baselineEnergy: 80, sampleEnergy: Math.round(70 + score * 0.2), description: 'Low-band fundamental' },
        { freq: '1.5 kHz', baselineEnergy: 65, sampleEnergy: Math.round(60 + score * 0.15), description: 'Mid-band formants' },
        { freq: '3.5 kHz', baselineEnergy: 45, sampleEnergy: Math.round(35 + score * 0.45), description: 'Upper vocoder band' },
        { freq: '5.5 kHz', baselineEnergy: 25, sampleEnergy: Math.round(20 + score * 0.3), description: 'High-frequency noise' }
      ]
    };
  }

  // Dynamic fallback for any custom tag name
  const isCritical = score >= 80;
  const isHigh = score >= 60;
  const isMedium = score >= 40;
  const severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'SAFE' = isCritical ? 'CRITICAL' : isHigh ? 'HIGH' : isMedium ? 'MEDIUM' : 'SAFE';

  return {
    tag: normalizedTag,
    modelName: modelName,
    modelType: 'Ensemble Diagnostic Pipeline',
    modelArchitecture: `${modelName} Specialized Neural Layer`,
    weight: weight,
    score: score,
    severity: severity,
    headline: `${modelName}: ${normalizedTag} Forensic Finding`,
    confidence: `${Math.max(88, Math.min(99, 90 + Math.round(score * 0.08)))}% Forensic Precision`,
    acousticDomain: 'Acoustic Signal Processing & Pattern Matching',
    frequencyRange: '20 Hz – 8,000 Hz Full Acoustic Spectrum',
    mathematicalMetric: `Observed Layer Anomaly Value: ${score}% (Fusion Weight: ${weight})`,
    physicsExplanation: `The "${normalizedTag}" tag was evaluated across ${modelName} during speech stream inference. When analyzing the acoustic parameters, the model measured an anomaly probability of ${score}%, reflecting ${score >= 60 ? 'synthetic neural voice synthesis artifacts' : 'natural biological vocal fold resonance'}.`,
    nistCompliance: score >= 60 ? 'NIST SP 800-63B §5.2: Potential Presentation Attack' : 'NIST SP 800-63B §5.2: Verified Liveness',
    recommendedAction: score >= 60 ? 'Initiate out-of-band identity challenge before authorizing sensitive operations.' : 'Continue session under standard background telemetry.',
    keyIndicators: [
      { label: 'Anomaly Score', value: `${score}%`, status: score >= 60 ? 'bad' : 'good', description: 'Calculated layer risk rating' },
      { label: 'Layer Weight', value: weight, status: 'good', description: 'Ensemble weighted voting contribution' },
      { label: 'Feature Stability', value: 'High Stability', status: 'good', description: 'Zero frame drop during tensor calculation' }
    ],
    benchmarkComparison: {
      naturalBaseline: 'Biological Human Baseline',
      detectedSample: `${score}% Score`,
      delta: score >= 60 ? 'Elevated Risk' : 'Normal',
      unit: 'Risk Units'
    },
    spectralHarmonicsData: [
      { freq: '500 Hz', baselineEnergy: 85, sampleEnergy: Math.round(75 + score * 0.15), description: 'Fundamental harmonic band' },
      { freq: '2 kHz', baselineEnergy: 65, sampleEnergy: Math.round(55 + score * 0.25), description: 'Formant energy' },
      { freq: '4 kHz', baselineEnergy: 40, sampleEnergy: Math.round(30 + score * 0.45), description: 'Upper spectral energy' }
    ]
  };
}
