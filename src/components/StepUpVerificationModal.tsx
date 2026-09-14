import React, { useState } from 'react';
import { 
  X, 
  KeyRound, 
  PhoneCall, 
  Smartphone, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  Loader2, 
  Volume2, 
  RotateCw,
  Fingerprint
} from 'lucide-react';
import { CallScenario } from '../types';

interface StepUpVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenario: CallScenario;
  onVerificationComplete: (method: string, success: boolean) => void;
}

export const StepUpVerificationModal: React.FC<StepUpVerificationModalProps> = ({
  isOpen,
  onClose,
  scenario,
  onVerificationComplete
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'callback' | 'fido2' | 'phonetic'>('phonetic');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [stepState, setStepState] = useState<'idle' | 'in_progress' | 'passed' | 'failed'>('idle');
  const [phoneticSeed] = useState<string>('BRAVO-92-SIERRA-47-TANGO');

  if (!isOpen) return null;

  const handleExecuteVerification = () => {
    setIsProcessing(true);
    setStepState('in_progress');

    // Simulate verification check
    setTimeout(() => {
      setIsProcessing(false);
      // For synthetic clones, secondary verification fails because caller cannot respond to out-of-band challenge
      const isGenuine = scenario.scenarioType === 'GENUINE_CUSTOMER_WIRE';
      if (selectedMethod === 'phonetic') {
        // Phonetic challenge detects machine latency and vocoder breakdown
        setStepState(isGenuine ? 'passed' : 'failed');
        onVerificationComplete('Phonetic Seed Challenge', isGenuine);
      } else if (selectedMethod === 'callback') {
        // Real phone rings genuine user who denies making current call!
        setStepState(isGenuine ? 'passed' : 'failed');
        onVerificationComplete('Hardware Line Call-Back', isGenuine);
      } else {
        setStepState(isGenuine ? 'passed' : 'failed');
        onVerificationComplete('FIDO2 Hardware Push', isGenuine);
      }
    }, 2000);
  };

  const handleReset = () => {
    setStepState('idle');
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden font-sans max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-mono font-bold text-sm text-slate-900 uppercase tracking-wide">
                STEP-UP SECONDARY VERIFICATION
              </h3>
              <p className="text-[11px] text-slate-500 font-mono">
                Target: {scenario.claimedIdentity}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          
          {/* Method Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono-code text-slate-600 font-bold uppercase">
              SELECT OUT-OF-BAND PROTOCOL:
            </label>
            
            <div className="grid grid-cols-1 gap-2">
              
              {/* Option 1: Phonetic Seed Challenge */}
              <button
                type="button"
                onClick={() => { setSelectedMethod('phonetic'); handleReset(); }}
                className={`p-3 rounded-lg border text-left transition-all flex items-start gap-3 shadow-2xs ${
                  selectedMethod === 'phonetic'
                    ? 'bg-blue-50/70 border-blue-500 ring-1 ring-blue-500/30'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Fingerprint className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono-code text-xs font-bold text-slate-900 flex items-center gap-2">
                    Dynamic Phonetic Seed Challenge
                    <span className="text-[9px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded border border-blue-200 tracking-tight">Recommended</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Forces live caller to articulate randomized, non-cached phonetic sequences. Tests vocal tract articulatory delay and vocoder phase glitching.
                  </p>
                </div>
              </button>

              {/* Option 2: Out-of-band Callback */}
              <button
                type="button"
                onClick={() => { setSelectedMethod('callback'); handleReset(); }}
                className={`p-3 rounded-lg border text-left transition-all flex items-start gap-3 shadow-2xs ${
                  selectedMethod === 'callback'
                    ? 'bg-slate-100 border-slate-400 ring-1 ring-slate-400/30'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <PhoneCall className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono-code text-xs font-bold text-slate-900">
                    Hardware Secure Line Call-Back
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Dispatches automated voice handshake to enrolled physical enterprise landline / mobile registered in vault.
                  </p>
                </div>
              </button>

              {/* Option 3: FIDO2 Hardware Push */}
              <button
                type="button"
                onClick={() => { setSelectedMethod('fido2'); handleReset(); }}
                className={`p-3 rounded-lg border text-left transition-all flex items-start gap-3 shadow-2xs ${
                  selectedMethod === 'fido2'
                    ? 'bg-blue-50/70 border-blue-500 ring-1 ring-blue-500/30'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Smartphone className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono-code text-xs font-bold text-slate-900">
                    Enrolled FIDO2 Mobile Push
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Transmits high-priority biometric authorization challenge to registered corporate security token.
                  </p>
                </div>
              </button>

            </div>
          </div>

          {/* Interactive Challenge Display */}
          {selectedMethod === 'phonetic' && (
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-1.5 shadow-2xs">
              <span className="text-[11px] font-mono-code text-slate-500 font-semibold uppercase">
                OPERATOR SCRIPT: "PLEASE REPEAT THE PHONETIC CODE:"
              </span>
              <div className="p-2.5 bg-white rounded border border-slate-300 font-mono-code text-center text-sm font-bold text-blue-700 tracking-wider shadow-2xs">
                {phoneticSeed}
              </div>
            </div>
          )}

          {/* Execution & Result State */}
          {stepState === 'in_progress' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center gap-3 text-xs font-mono-code text-slate-700">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>DISPATCHING CHALLENGE & LISTENING TO VOCAL COHERENCE...</span>
            </div>
          )}

          {stepState === 'failed' && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg space-y-1 shadow-2xs">
              <div className="flex items-center gap-2 text-rose-800 font-mono-code font-bold text-xs uppercase">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                VERIFICATION CHALLENGE FAILED: AI SYNTHESIS DETECTED
              </div>
              <p className="text-xs text-rose-700 leading-relaxed font-sans">
                Caller exhibited +420ms neural synthesis buffering lag. FIDO2 / Out-of-band phone line reached genuine executive who was unaware of current call.
              </p>
            </div>
          )}

          {stepState === 'passed' && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-1 shadow-2xs">
              <div className="flex items-center gap-2 text-blue-800 font-mono-code font-bold text-xs uppercase">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                VERIFICATION CHALLENGE PASSED
              </div>
              <p className="text-xs text-blue-700 leading-relaxed font-sans">
                Phonetic vocal tract acoustic response and FIDO2 cryptographic token match enrolled vault record.
              </p>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 text-xs bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg font-mono font-bold shadow-2xs transition-colors active:scale-95"
          >
            CLOSE
          </button>

          {stepState === 'idle' ? (
            <button
              type="button"
              onClick={handleExecuteVerification}
              disabled={isProcessing}
              className="min-h-[44px] px-5 text-xs font-bold bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg font-mono shadow-2xs transition-colors active:scale-95"
            >
              DISPATCH CHALLENGE
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-4 text-xs flex items-center gap-1.5 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg font-mono font-bold shadow-2xs transition-colors active:scale-95"
            >
              <RotateCw className="w-4 h-4 text-blue-600" />
              RE-TEST PROTOCOL
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
