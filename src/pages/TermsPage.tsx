import React from 'react';
import { FileText, ShieldAlert, Scale, Check, ArrowLeft } from 'lucide-react';

interface TermsPageProps {
  onBack: () => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
        <span className="text-xs font-mono text-slate-400">
          Last Revised: September 2026
        </span>
      </div>

      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Terms &amp; Conditions of Service
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Authorized SOC Use &bull; Telephony Defense SLA &bull; Fraud Prevention Protocols
            </p>
          </div>
        </div>
      </div>

      {/* Terms Body */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8 text-slate-300 text-sm leading-relaxed">
        
        <section className="space-y-3">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <Check className="w-4 h-4 text-blue-400" />
            1. Authorized Enterprise &amp; Security Analyst Use
          </h2>
          <p>
            VoxShield is designed exclusively for authorized corporate security operations centers (SOC), fraud investigations teams, financial institutions, and telecom compliance officers. You agree to use the platform solely for lawful identity verification, forensic audio triage, and deepfake mitigation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            2. Prohibited Conduct &amp; Reverse-Engineering
          </h2>
          <p>
            Users and integrating systems may not:
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
            <li>Attempt to bypass rate limiters, security sandboxes, or acoustic telemetry honeypots.</li>
            <li>Use the detection weights or adversarial feedback to train or refine malicious synthetic voice clones.</li>
            <li>Submit unconsented non-commercial surveillance audio violating local wiretapping or biometric privacy statutes.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            3. Forensic Accuracy &amp; Liability Limitation
          </h2>
          <p>
            While our multi-model Bayesian ensemble achieves an empirical Equal Error Rate (EER) of &lt;3.8% against ASVspoof 2021 and in-the-wild neural vocoders, acoustic analysis represents probabilistic biometric risk scoring. Critical disbursements and wire authorizations must follow the recommended multi-channel step-up verification protocols.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <Scale className="w-4 h-4 text-indigo-400" />
            4. Service Availability &amp; Edge Latency SLA
          </h2>
          <p>
            We target 99.95% operational uptime for edge feature extraction with sub-180ms inference response times. Maintenance windows and ML model weights updates are published in the Admin Audit Console.
          </p>
        </section>

      </div>
    </div>
  );
};
