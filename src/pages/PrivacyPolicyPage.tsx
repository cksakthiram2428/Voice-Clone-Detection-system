import React from 'react';
import { Shield, Lock, EyeOff, Server, FileText, CheckCircle2, ArrowLeft } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Top Breadcrumb / Return */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
        <span className="text-xs font-mono text-slate-400">
          Effective: September 2026 &bull; Version 2.4.0
        </span>
      </div>

      {/* Main Document Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Enterprise Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Zero-Audio Retention &bull; NIST SP 800-63B &bull; GDPR &amp; CCPA Compliant
            </p>
          </div>
        </div>
      </div>

      {/* Policy Content Sections */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8 text-slate-300 text-sm leading-relaxed">
        
        {/* Section 1 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <EyeOff className="w-4 h-4 text-emerald-400" />
            <h2>1. Zero-Audio Retention Architecture (RAM-Only Telemetry)</h2>
          </div>
          <p>
            VoxShield is engineered under a strict <strong>Zero-Audio Retention Guarantee</strong>. When an acoustic signal is routed through our live triage engine or uploaded for deepfake verification:
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
            <li>Audio waveforms are buffered exclusively in volatile, encrypted RAM.</li>
            <li>Once Fast Fourier Transform (FFT), spectral centroid extraction, and mel-frequency cepstral coefficients (MFCCs) are calculated, raw audio buffers are cryptographically zeroized.</li>
            <li>No raw human speech audio recordings are ever written to persistent disk storage, databases, or training logs.</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <Lock className="w-4 h-4 text-blue-400" />
            <h2>2. Acoustic Descriptors &amp; Data Collected</h2>
          </div>
          <p>
            Our neural classification ensemble extracts non-invertible numerical descriptors to detect synthetic vocoder artifacts:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
              <span className="font-mono font-bold text-blue-400 uppercase">Non-Reversible Telemetry</span>
              <p className="text-slate-400">
                Phase variance, high-frequency cutoff ratios (3.8–4.4 kHz), zero-crossing rates, and pitch contour jitter.
              </p>
            </div>
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
              <span className="font-mono font-bold text-emerald-400 uppercase">Audit Metadata</span>
              <p className="text-slate-400">
                Timestamp, SHA-256 compliance hash, security analyst ID, and calculated synthetic risk index.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <Server className="w-4 h-4 text-indigo-400" />
            <h2>3. AI Model Governance &amp; Third-Party Processing</h2>
          </div>
          <p>
            When deep agentic reasoning is requested via Gemini Flash neural models, only anonymized acoustic metadata (frequency distributions, micro-tremor values, and transaction risk flags) is transmitted over TLS 1.3 encrypted channels. No customer personal voiceprints are stored or used for foundational model re-training.
          </p>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h2>4. Security Operations &amp; Data Rights</h2>
          </div>
          <p>
            In compliance with GDPR Article 17 and California Consumer Privacy Act (CCPA):
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
            <li>Enterprise administrators maintain full rights to export or purge audit incident logs at any time.</li>
            <li>All cryptographic audit receipts are verifiable using FIPS 140-3 validated SHA-256 hashing.</li>
            <li>For privacy or forensic data inquiries, contact the designated Data Protection Officer at <code className="text-blue-400 font-mono">dpo@voxshield.io</code>.</li>
          </ul>
        </section>

      </div>
    </div>
  );
};
