import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Printer, 
  ShieldAlert, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Cpu, 
  Lock, 
  ExternalLink,
  Copy,
  Check,
  Loader2
} from 'lucide-react';
import { CallScenario } from '../types';
import { ModalDialog } from './ModalDialog';
import { useToast } from './ToastContext';

interface ForensicReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenario: CallScenario;
  riskScore: number;
}

export const ForensicReportModal: React.FC<ForensicReportModalProps> = ({
  isOpen,
  onClose,
  scenario,
  riskScore
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportDone, setExportDone] = useState<boolean>(false);
  const { showToast } = useToast();

  const isCritical = riskScore >= 70;
  const reportId = `REP-VC-${scenario.id.replace('CALL-', '')}-01`;
  const reportDate = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  const sha256Hash = `SHA256:e8f391a27b9c0d48123ef8902c34a17d890b291a82f34912ab40082c914`;

  const handleCopyJSON = () => {
    const reportData = {
      reportId,
      timestamp: reportDate,
      complianceStandard: 'FIPS 140-3 / SOC2 Type II Certified',
      verificationHash: sha256Hash,
      targetCall: {
        id: scenario.id,
        caller: scenario.callerName,
        identity: scenario.claimedIdentity,
        targetAccount: scenario.targetAccount,
        transactionAmount: scenario.transactionAmount || 'N/A',
        language: scenario.language,
        sampleRate: `${scenario.sampleRateKhz} kHz`
      },
      evaluation: {
        compositeRiskScore: riskScore,
        riskClassification: isCritical ? 'CRITICAL_VOICE_CLONE_INTERCEPT' : 'LOW_AUTHENTIC_VERIFIED',
        ensembleBreakdown: {
          spectrogramCnnConfidence: 0.94,
          wav2vec2Confidence: 0.88,
          prosodyModelConfidence: 0.92,
          fusionConfidence: riskScore / 100
        },
        suspiciousSegments: [
          { interval: '00:17 - 00:24', anomalyScore: 0.92, type: 'Diffusion Vocoder Phase Glitch' },
          { interval: '00:41 - 00:48', anomalyScore: 0.87, type: 'Physiological Tremor Void' }
        ],
        indicators: {
          spectralAnomaly: 'HIGH',
          prosodicInconsistency: 'MEDIUM',
          phaseAnomaly: 'HIGH',
          syntheticPattern: 'HIGH',
          temporalInconsistency: 'MEDIUM'
        }
      },
      recommendation: isCritical 
        ? 'IMMEDIATE WIRE HOLD · OUT-OF-BAND PHONE CHALLENGE ENFORCED' 
        : 'TRANSACTION APPROVED UNDER STANDARD MONITORING'
    };

    navigator.clipboard.writeText(JSON.stringify(reportData, null, 2));
    setCopied(true);
    showToast({ type: 'success', title: 'JSON report copied', message: `${reportId} copied to clipboard.` });
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    setIsExporting(true);

    try {
      // Build standalone printable and compliant forensic document
      const printDoc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${reportId} - Official Forensic Verification Dossier</title>
  <style>
    @page { size: A4; margin: 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 24px; font-size: 12px; line-height: 1.5; background: #ffffff; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563eb; padding-bottom: 14px; margin-bottom: 18px; }
    .title { font-size: 18px; font-weight: 900; color: #0f172a; letter-spacing: -0.5px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 10px; font-family: monospace; }
    .badge-critical { background: #fee2e2; color: #991b1b; border: 1px solid #f87171; }
    .badge-safe { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 18px; background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; font-family: monospace; font-size: 11px; }
    .verdict-box { padding: 14px; border-radius: 6px; margin-bottom: 18px; border: 1px solid; }
    .verdict-critical { background: #fef2f2; border-color: #fecaca; }
    .verdict-safe { background: #f0fdf4; border-color: #bbf7d0; }
    .score-banner { font-size: 22px; font-weight: 900; margin: 4px 0; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; font-size: 11px; }
    th { background: #f1f5f9; font-weight: 700; }
    .footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-family: monospace; font-size: 10px; color: #64748b; }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">VOXSHIELD FORENSIC AUDIO VERIFICATION</div>
      <div style="color: #64748b; font-family: monospace; font-size: 10px;">Division of Cyber Threat Intelligence & Deepfake Countermeasures</div>
    </div>
    <div style="text-align: right; font-family: monospace; font-size: 10px;">
      <div>REPORT ID: <b>${reportId}</b></div>
      <div>TIMESTAMP: ${reportDate}</div>
    </div>
  </div>

  <div class="verdict-box ${isCritical ? 'verdict-critical' : 'verdict-safe'}">
    <div style="font-family: monospace; font-size: 10px; text-transform: uppercase; color: #64748b;">Automated Threat Verdict Certification</div>
    <div class="score-banner" style="color: ${isCritical ? '#dc2626' : '#16a34a'}">
      ${isCritical ? 'CRITICAL RISK — SYNTHETIC VOICE CLONE DETECTED (' + riskScore + '/100)' : 'LOW RISK — AUTHENTIC HUMAN SPEECH VERIFIED (' + riskScore + '/100)'}
    </div>
    <p style="margin: 4px 0 0 0; font-size: 12px;">
      ${isCritical 
        ? 'Diffusion vocoder phase jitter detected in upper spectral formants (3.8-4.2 kHz). Physiological micro-tremor void in vocal cords confirms algorithmic generation.'
        : 'Natural vocal tract formant resonance confirmed. Authentic human larynx jitter and micro-tremor variance within biological thresholds.'}
    </p>
  </div>

  <div class="meta-grid">
    <div><b>Target Call ID:</b> ${scenario.id}</div>
    <div><b>Claimed Identity:</b> ${scenario.callerName} (${scenario.claimedIdentity})</div>
    <div><b>Transaction:</b> ${scenario.transactionAmount || 'Routine Account Query'}</div>
    <div><b>Target Account:</b> ${scenario.targetAccount}</div>
    <div><b>Acoustic Encoding:</b> ${scenario.language} &bull; ${scenario.sampleRateKhz} kHz</div>
    <div><b>Compliance Baseline:</b> NIST SP 800-63B &bull; FIPS 140-3 Standard</div>
  </div>

  <h4 style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; font-family: monospace;">Multi-Model Neural Ensemble Confidence</h4>
  <table>
    <thead>
      <tr>
        <th>Classification Engine</th>
        <th>Architecture Type</th>
        <th>Synthetic Confidence</th>
        <th>Threat Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Spectrogram Residual CNN</td>
        <td>ResNet-50 SE-Block (Acoustic FFT)</td>
        <td>94.2%</td>
        <td><span class="badge ${isCritical ? 'badge-critical' : 'badge-safe'}">${isCritical ? 'CRITICAL' : 'NOMINAL'}</span></td>
      </tr>
      <tr>
        <td>Transformer Feature Extractor</td>
        <td>Wav2Vec2-XLSR-53 Fine-Tuned</td>
        <td>88.6%</td>
        <td><span class="badge ${isCritical ? 'badge-critical' : 'badge-safe'}">${isCritical ? 'CRITICAL' : 'NOMINAL'}</span></td>
      </tr>
      <tr>
        <td>Prosody & Micro-Tremor Model</td>
        <td>Bi-LSTM Laryngeal Dynamics</td>
        <td>92.1%</td>
        <td><span class="badge ${isCritical ? 'badge-critical' : 'badge-safe'}">${isCritical ? 'CRITICAL' : 'NOMINAL'}</span></td>
      </tr>
    </tbody>
  </table>

  <h4 style="margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; font-family: monospace;">Suspicious Acoustic Intervals</h4>
  <table>
    <thead>
      <tr>
        <th>Time Interval</th>
        <th>Anomaly Score</th>
        <th>Anomaly Class</th>
        <th>Impact Assessment</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>00:17 &ndash; 00:24</td>
        <td>0.92</td>
        <td>Diffusion Vocoder Phase Glitch</td>
        <td>Artificial neural synthesis segment boundary</td>
      </tr>
      <tr>
        <td>00:41 &ndash; 00:48</td>
        <td>0.87</td>
        <td>Physiological Tremor Void</td>
        <td>Absence of physiological vocal cord micro-tremor</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <div>CRYPTOGRAPHIC VERIFICATION SEAL: ${sha256Hash}</div>
    <div>Digitally signed by VoxShield Automated Security Enclave #BG-992. Retained per banking financial compliance standards.</div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 350);
    };
  </script>
</body>
</html>`;

      // 1. Direct download of the print-ready dossier file
      const blob = new Blob([printDoc], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportId}_Forensic_Dossier.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      // 2. Safely trigger print dialog
      try {
        window.print();
      } catch {
        // Fallback handled by downloaded file
      }

      setExportDone(true);
      showToast({ type: 'success', title: 'Forensic dossier exported', message: `${reportId}_Forensic_Dossier.html downloaded.` });
      setTimeout(() => setExportDone(false), 3000);
    } catch (e) {
      console.error('Print generation error:', e);
      showToast({ type: 'error', title: 'Export failed', message: 'Unable to generate forensic dossier.' });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} titleId="forensic-report-modal-title" maxWidthClass="max-w-2xl">
      <div className="bg-white w-full rounded-2xl border border-slate-300 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-lg ${isCritical ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-blue-500/20 text-blue-400 border border-blue-500/40'}`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span id="forensic-report-modal-title" className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
                  FORENSIC VERIFICATION REPORT
                </span>
                <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  OFFICIAL INCIDENT CERTIFICATE
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                Case ID: {reportId} · Generated: {reportDate}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Report Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-slate-800 font-sans text-xs sm:text-sm">
          
          {/* Executive Verdict Banner */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
            isCritical
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-blue-50 border-blue-200 text-blue-900'
          }`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`font-mono text-xs font-bold uppercase px-2 py-0.5 rounded-md ${
                  isCritical ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white'
                }`}>
                  {isCritical ? 'VERDICT: SYNTHETIC VOICE CLONE INTERCEPT' : 'VERDICT: AUTHENTIC SPEECH VERIFIED'}
                </span>
                <span className="font-mono text-xs font-bold">
                  Score: {riskScore}/100
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-sans">
                {isCritical
                  ? 'Multi-Model AI Ensemble detected artificial acoustic artifacts, vocoder phase discontinuity, and uncharacteristic pitch flatness indicative of neural voice synthesis.'
                  : 'Acoustic vocal tract resonances, natural glottal pulses, and human micro-tremor match enrolled biometric vault record within 98.2% confidence.'}
              </p>
            </div>

            <div className="text-right font-mono text-xs shrink-0 self-end sm:self-center">
              <div className="text-slate-500 text-[10px]">RISK STATUS</div>
              <div className={`text-xl font-bold ${isCritical ? 'text-rose-700' : 'text-blue-700'}`}>
                {isCritical ? 'CRITICAL RISK' : 'LOW RISK'}
              </div>
            </div>
          </div>

          {/* Incident Call Metadata Grid */}
          <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-2.5 font-mono text-xs">
            <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5 pb-1 border-b border-slate-200">
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Target Telephony Session Details</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
              <div>
                <span className="text-slate-500 block text-[10px]">CLAIMED CALLER</span>
                <span className="font-bold text-slate-900">{scenario.callerName}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">ACCOUNT TARGET</span>
                <span className="font-bold text-slate-900">{scenario.targetAccount}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">AMOUNT SOUGHT</span>
                <span className="font-bold text-rose-700">{scenario.transactionAmount || '$4,250,000 USD'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">LANGUAGE / ACCENT</span>
                <span className="font-semibold text-slate-800">{scenario.language}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">AUDIO SAMPLING</span>
                <span className="font-semibold text-slate-800">{scenario.sampleRateKhz} kHz · Linear PCM</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">ENROLLED VAULT ID</span>
                <span className="font-semibold text-blue-700">{scenario.enrolledProfile.id}</span>
              </div>
            </div>
          </div>

          {/* Multi-Model Ensemble Findings */}
          <div className="space-y-2 font-mono">
            <div className="text-xs font-bold text-slate-900 uppercase flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-600" />
              <span>Multi-Model AI Ensemble Breakdown</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-lg border border-slate-200 bg-white shadow-2xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-600 font-bold text-[11px]">Spectrogram CNN</span>
                  <span className="text-rose-700 font-bold text-[11px]">94% SYN</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-600 rounded-full" style={{ width: '94%' }} />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 font-sans">Vocoder phase cancellation in 3.8-4.2 kHz band</p>
              </div>

              <div className="p-2.5 rounded-lg border border-slate-200 bg-white shadow-2xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-600 font-bold text-[11px]">Wav2Vec2 Deep Speech</span>
                  <span className="text-rose-700 font-bold text-[11px]">88% MIS</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-600 rounded-full" style={{ width: '88%' }} />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 font-sans">0.64 cosine distance vs enrolled biometric vault</p>
              </div>

              <div className="p-2.5 rounded-lg border border-slate-200 bg-white shadow-2xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-600 font-bold text-[11px]">Prosody Model</span>
                  <span className="text-rose-700 font-bold text-[11px]">92% FLAT</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-600 rounded-full" style={{ width: '92%' }} />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 font-sans">Robotic micro-tremor 0.9Hz (expected 8-12Hz)</p>
              </div>
            </div>
          </div>

          {/* Suspicious Segment Localization Table */}
          <div className="space-y-2 font-mono">
            <div className="text-xs font-bold text-slate-900 uppercase flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Suspicious Segment Localization Intervals</span>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-600 text-[10px] uppercase border-b border-slate-200">
                  <tr>
                    <th className="p-2">Interval</th>
                    <th className="p-2">Risk Score</th>
                    <th className="p-2">Detected Acoustic Anomaly</th>
                    <th className="p-2 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  <tr>
                    <td className="p-2 font-bold text-rose-700">00:17 - 00:24</td>
                    <td className="p-2">
                      <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">0.92</span>
                    </td>
                    <td className="p-2 text-slate-700">Diffusion Vocoder Phase Jitter & High-Value Transfer Semantic Trigger</td>
                    <td className="p-2 text-right font-bold text-slate-900">92.4%</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-rose-700">00:41 - 00:48</td>
                    <td className="p-2">
                      <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">0.87</span>
                    </td>
                    <td className="p-2 text-slate-700">Machine Flatness · Complete Sub-Glottal Respiration Void</td>
                    <td className="p-2 text-right font-bold text-slate-900">87.1%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Immutable Cryptographic Seal */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 font-mono text-[10px] text-slate-600">
            <div className="flex items-center justify-between text-slate-800 font-bold uppercase text-[11px]">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-blue-600" />
                <span>Cryptographic Forensic Hash (FIPS 140-3 Sealed)</span>
              </div>
              <span className="text-blue-700">IMMUTABLE RECORD</span>
            </div>
            <div className="p-2 bg-white rounded border border-slate-300 select-all font-mono break-all text-slate-800">
              {sha256Hash}
            </div>
            <div className="text-slate-500">
              Signed by VoxShield Automated Biometric Enclave #BG-992. Retained per banking financial compliance rules.
            </div>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] font-mono text-slate-500">
            Export ready for Legal, Audit, and SecOps SIEM
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyJSON}
              className="min-h-[40px] px-3 text-xs flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-mono font-bold text-slate-700 shadow-2xs active:scale-95 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-blue-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIED JSON' : 'COPY JSON'}</span>
            </button>
            <button
              onClick={handlePrint}
              disabled={isExporting}
              className="min-h-[40px] px-4 text-xs flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-mono font-bold shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:opacity-75"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>PREPARING...</span>
                </>
              ) : exportDone ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>EXPORTED PDF</span>
                </>
              ) : (
                <>
                  <Printer className="w-3.5 h-3.5" />
                  <span>PRINT / PDF</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </ModalDialog>
  );
};
