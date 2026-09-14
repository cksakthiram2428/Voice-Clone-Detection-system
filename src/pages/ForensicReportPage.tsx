import React from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  Lock, 
  Clock, 
  Hash, 
  Calendar,
  AlertTriangle
} from 'lucide-react';

interface ForensicReportPageProps {
  onOpenReportModal: () => void;
}

export const ForensicReportPage: React.FC<ForensicReportPageProps> = ({ onOpenReportModal }) => {
  const handlePrint = () => {
    try {
      window.print();
    } catch {
      onOpenReportModal();
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            LEGAL & COMPLIANCE FORENSIC EXPORTS
          </span>
          <h1 className="text-2xl font-black tracking-tight mt-1">Forensic Reports Dossier</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Tamper-evident evidentiary documents for law enforcement, insurance claims, and internal audit committees.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-blue-400" />
            <span>Print Report</span>
          </button>
          <button
            onClick={onOpenReportModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Open Detailed PDF Export</span>
          </button>
        </div>
      </div>

      {/* Official Forensic Report Document Canvas */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-md max-w-4xl mx-auto space-y-6 font-sans">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight uppercase">VOXSHIELD FORENSIC AUDIO TRIAGE</h2>
              <p className="text-xs text-slate-500 font-mono">Division of Cyber Threat Intelligence & Deepfake Countermeasures</p>
            </div>
          </div>

          <div className="text-right font-mono text-xs text-slate-500">
            <div>REPORT ID: <span className="text-blue-600 font-bold">RPT-2026-0941-SEC</span></div>
            <div>ISSUED: <span className="text-slate-700 dark:text-slate-300">2026-09-10 09:44 UTC</span></div>
          </div>
        </div>

        {/* Executive Summary Callout */}
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs space-y-1.5">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-bold text-sm">
            <ShieldAlert className="w-4 h-4" />
            <span>CONFIRMED SYNTHETIC IMPERSONATION ATTACK (HIGH RISK)</span>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            The target audio recording exhibited synthetic neural vocoder characteristics, abnormal formant cutoffs at 4.2 kHz, and a complete absence of physiological vocal tremor. Spoken context matches high-urgency unauthorized treasury wire fraud.
          </p>
        </div>

        {/* Evidentiary Details Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-400 block text-[10px]">CASE NUMBER</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">VX-2026-00941</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-400 block text-[10px]">AUDIO DURATION</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">48.2 SECONDS (16 kHz PCM)</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-400 block text-[10px]">CLAIMED CALLER IDENTITY</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">VIKRAM MALHOTRA (EXECUTIVE CEO)</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-400 block text-[10px]">CALCULATED COMPOSITE RISK</span>
            <span className="font-bold text-red-600 dark:text-red-400">87 / 100 (CRITICAL LEVEL)</span>
          </div>
        </div>

        {/* Multi-Model Score Table */}
        <div>
          <h3 className="text-xs font-bold font-mono uppercase text-slate-400 mb-2 tracking-wider">
            DETECTION ENSEMBLE BREAKDOWN
          </h3>
          <table className="w-full text-xs font-mono border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="p-2.5 text-left">Detection Model</th>
                <th className="p-2.5 text-center">Score</th>
                <th className="p-2.5 text-center">Confidence</th>
                <th className="p-2.5 text-left">Primary Forensic Observation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="p-2.5 font-bold">Spectrogram CNN</td>
                <td className="p-2.5 text-center font-bold text-red-600">91%</td>
                <td className="p-2.5 text-center">0.96</td>
                <td className="p-2.5">Vocoder phase discontinuity in 3.5–4.8 kHz region</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold">Wav2Vec2 Speech</td>
                <td className="p-2.5 text-center font-bold text-red-600">88%</td>
                <td className="p-2.5 text-center">0.93</td>
                <td className="p-2.5">Neural acoustic token anomaly matches cloned voicebank</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold">Prosody & Pitch</td>
                <td className="p-2.5 text-center font-bold text-amber-600">72%</td>
                <td className="p-2.5 text-center">0.84</td>
                <td className="p-2.5">Robotic pitch stability with zero human micro-tremor</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold">Speaker Embedding</td>
                <td className="p-2.5 text-center font-bold text-blue-600">63%</td>
                <td className="p-2.5 text-center">0.78</td>
                <td className="p-2.5">Cosine distance 0.41 against authorized executive reference</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Cryptographic Attestation Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 font-mono gap-2">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>SHA-256: 7f9a2b8e5c1d3f4a9b6e8d2c0f1a4e7b9c2d5e8f1a3b5c7e9d1f3a5b7c9e1d3f</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>ISO 27001 & NIST Evidentiary Compliant</span>
          </div>
        </div>

      </div>

    </div>
  );
};
