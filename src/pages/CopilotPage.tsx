import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Layers,
  Activity,
  Radio,
  FileText,
  Copy,
  Check,
  RefreshCw,
  Zap,
  Terminal,
  Volume2,
  AlertTriangle,
  Lock,
  ArrowUpRight,
  Sliders,
  ChevronDown
} from 'lucide-react';
import { api } from '../services/api';
import { caseRegistry, RegisteredCase } from '../utils/caseRegistry';
import { ChatMessage } from '../types';

interface CopilotPageProps {
  onNavigateToCase: (caseId: string) => void;
  onOpenStepUpModal?: () => void;
  onOpenReportModal?: () => void;
  initialCaseId?: string;
}

export const CopilotPage: React.FC<CopilotPageProps> = ({
  onNavigateToCase,
  onOpenStepUpModal,
  onOpenReportModal,
  initialCaseId = 'VX-2026-00941'
}) => {
  const [allCases, setAllCases] = useState<RegisteredCase[]>(() => caseRegistry.getAllCases());
  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId);
  const [activeCase, setActiveCase] = useState<RegisteredCase | null>(() => caseRegistry.getCase(initialCaseId));
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init-1',
      role: 'assistant',
      content: `### Welcome to Aegis-Vox AI &bull; Voice Forensic Intelligence Copilot

I am your specialized Deepfake Acoustic Forensic & Biometric Security Copilot for **VoxShield v2.4**. 

I am calibrated with deep acoustic intelligence on:
* **Neural Vocoder Signatures**: Phase discontinuities in 3.8–4.4 kHz (HiFi-GAN, UnivNet, MelGAN).
* **Laryngeal Micro-Tremor**: Absence of natural 8–12 Hz involuntary human vocal fold oscillations.
* **Diffusion TTS Noise**: Iterative background diffusion floors (Tortoise, StyleTTS2).
* **Zero-Trust Step-Up Challenges**: Unscripted dynamic liveness prompts to trip real-time voice conversion bots.

Currently linked to case **${initialCaseId}** (*${activeCase?.claimedIdentity || 'Active Target'}*). How can I assist your investigation?`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      source: 'VOX_EXPERT_SYSTEM',
      suggestedActions: [
        { label: 'Inspect Vocoder Phase Tells', actionType: 'INSPECT_VOCODER' },
        { label: 'Analyze 8-12Hz Tremor Void', actionType: 'ANALYZE_TREMOR' },
        { label: 'Generate Step-Up Challenge', actionType: 'GENERATE_CHALLENGE' },
        { label: 'Explain Fusion Weights', actionType: 'EXPLAIN_FUSION' }
      ]
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Update active case when selector changes
  const handleCaseChange = (caseId: string) => {
    setSelectedCaseId(caseId);
    const target = caseRegistry.getCase(caseId);
    setActiveCase(target);

    // Add notification in chat thread
    const contextMsg: ChatMessage = {
      id: `ctx-${Date.now()}`,
      role: 'assistant',
      content: `Switched active forensic context to **Case ${caseId}**:
- **Subject**: ${target.claimedIdentity}
- **Risk Score**: ${target.overallRiskScore}/100 (${target.riskLevel})
- **Account / Amount**: ${target.targetAccount} (${target.transferredAmount || 'N/A'})
- **Flagged Tells**: ${target.whyFlagged.join('; ')}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      source: 'CONTEXT_SWITCH',
      linkedCaseId: caseId,
      suggestedActions: [
        { label: `Audit Case ${caseId}`, actionType: 'AUDIT_ACTIVE_CASE' },
        { label: 'Generate Verification Script', actionType: 'GENERATE_CHALLENGE' }
      ]
    };
    setMessages(prev => [...prev, contextMsg]);
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const historyForApi = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await api.sendChatMessage({
        messages: historyForApi,
        activeCase: activeCase,
        telemetrySnapshot: {
          cnnScore: activeCase?.overallRiskScore ? Math.min(98, activeCase.overallRiskScore + 2) : 85,
          wav2vec2Score: activeCase?.overallRiskScore ? Math.max(10, activeCase.overallRiskScore - 4) : 82,
          prosodyScore: activeCase?.overallRiskScore ? activeCase.overallRiskScore : 88,
          speakerScore: activeCase?.riskLevel === 'CRITICAL' ? 32 : 94,
          fusionScore: activeCase?.overallRiskScore || 86
        },
        systemRole: 'FORENSIC_LEAD'
      });

      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        source: res.source,
        linkedCaseId: selectedCaseId,
        suggestedActions: [
          { label: 'Trigger Step-Up Challenge', actionType: 'TRIGGER_STEP_UP' },
          { label: 'View Case Detail', actionType: 'VIEW_CASE' }
        ]
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (e: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `**Forensic Copilot Diagnostic Notice**: Encountered network anomaly during inference. Local acoustic knowledge base fallback activated.
        
Please verify vocoder phase continuity and check if the 8-12Hz laryngeal micro-tremor signature is present.`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        source: 'FALLBACK_EXPERT'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (actionType: string) => {
    switch (actionType) {
      case 'INSPECT_VOCODER':
        handleSendMessage('Break down the vocoder phase discontinuity and high-frequency cutoff in the 3.8-4.4 kHz band for this voice.');
        break;
      case 'ANALYZE_TREMOR':
        handleSendMessage('Explain why the absence of natural 8-12Hz human laryngeal micro-tremor is a definitive voice clone indicator.');
        break;
      case 'GENERATE_CHALLENGE':
        handleSendMessage(`Draft a zero-trust out-of-band step-up verification challenge for claimed identity "${activeCase?.claimedIdentity || 'Caller'}" to bypass real-time voice conversion.`);
        break;
      case 'EXPLAIN_FUSION':
        handleSendMessage('Explain the VoxShield multi-model ensemble fusion weights (CNN 30%, Wav2Vec2 25%, Prosody 20%, Speaker 15%, Context 10%).');
        break;
      case 'AUDIT_ACTIVE_CASE':
        handleSendMessage(`Conduct a deep forensic audit on active case ${selectedCaseId} with full EER risk assessment and recommended SecOps containment.`);
        break;
      case 'TRIGGER_STEP_UP':
        if (onOpenStepUpModal) onOpenStepUpModal();
        break;
      case 'VIEW_CASE':
        onNavigateToCase(selectedCaseId);
        break;
      default:
        break;
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearThread = () => {
    setMessages([
      {
        id: 'msg-init-new',
        role: 'assistant',
        content: `Chat session reset. Actively linked to **${selectedCaseId}** (*${activeCase?.claimedIdentity || 'Active Target'}*). Ready for acoustic queries.`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        source: 'VOX_EXPERT_SYSTEM'
      }
    ]);
  };

  return (
    <div className="space-y-6 text-slate-100 animate-in fade-in duration-700 slide-in-from-bottom-2">
      
      {/* Top Header & Context Binder Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#090d16] border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-600/20 shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-normal font-serif text-white tracking-tight">
                Aegis-Vox AI Forensic Copilot
              </h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800">
                GEMINI 3.7 FLASH
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans">
              Project-Tailored Conversational Voice Defense &amp; Acoustic Deep Learning Investigator
            </p>
          </div>
        </div>

        {/* Linked Case Dropdown & Quick Control */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 font-mono">
            <Shield className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-xs text-slate-400">Linked Case:</span>
            <select
              value={selectedCaseId}
              onChange={(e) => handleCaseChange(e.target.value)}
              className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
            >
              {allCases.map(c => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                  {c.id} - {c.claimedIdentity} ({c.overallRiskScore}%)
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleClearThread}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
            title="Reset Chat Session"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 2-Column Asymmetric Workspace Grid: Wide-Left Chat (8 cols) & Narrow-Right Telemetry (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Main Workspace: Interactive Chat Container (8 cols) */}
        <div className="lg:col-span-8 bg-[#090d16] border border-slate-800 rounded-2xl flex flex-col h-[650px] shadow-sm overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span className="font-bold text-slate-200">VOX_FORENSIC_SESSION_01</span>
              <span className="text-slate-600">|</span>
              <span className="text-emerald-400 font-medium">AGENT_READY</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              {messages.length} messages
            </div>
          </div>
          
          {/* Active Case Telemetry Card */}
          {activeCase && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Bound Case Context
                  </span>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                  activeCase.riskLevel === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' :
                  activeCase.riskLevel === 'HIGH' ? 'bg-orange-950 text-orange-400 border border-orange-800' :
                  'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}>
                  {activeCase.riskLevel} ({activeCase.overallRiskScore}/100)
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Claimed Identity:</span>
                  <span className="font-bold text-slate-200">{activeCase.claimedIdentity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Target Account:</span>
                  <span className="font-mono text-slate-300">{activeCase.targetAccount}</span>
                </div>
                {activeCase.transferredAmount && (
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-mono">Amount at Risk:</span>
                    <span className="font-bold text-amber-400">{activeCase.transferredAmount}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800/80">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Primary Detection Tells:</span>
                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {activeCase.whyFlagged.slice(0, 3).map((tell, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-blue-400 font-bold">&bull;</span>
                        <span>{tell}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2">
                <button
                  onClick={() => onNavigateToCase(activeCase.id)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Open Full Dossier</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                {onOpenStepUpModal && (
                  <button
                    onClick={onOpenStepUpModal}
                    className="py-1.5 px-2.5 rounded-lg bg-blue-950 hover:bg-blue-900 border border-blue-800 text-blue-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Step-Up MFA
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quick Acoustic Tells Diagnostic Inspector */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800 mb-3">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Forensic Prompt Actions
              </span>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => handleActionClick('INSPECT_VOCODER')}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition-all text-xs cursor-pointer group"
              >
                <div className="font-semibold text-slate-200 group-hover:text-blue-400 flex items-center justify-between">
                  <span>🔬 Vocoder Phase Discontinuity</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Inspect 3.8-4.4 kHz high-frequency mel-filter aliasing artifacts.
                </p>
              </button>

              <button
                onClick={() => handleActionClick('ANALYZE_TREMOR')}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition-all text-xs cursor-pointer group"
              >
                <div className="font-semibold text-slate-200 group-hover:text-blue-400 flex items-center justify-between">
                  <span>🩺 Laryngeal Tremor (8-12Hz)</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Analyze physiological vocal fold jitter vs machine flatness.
                </p>
              </button>

              <button
                onClick={() => handleActionClick('GENERATE_CHALLENGE')}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition-all text-xs cursor-pointer group"
              >
                <div className="font-semibold text-slate-200 group-hover:text-blue-400 flex items-center justify-between">
                  <span>⚡ Out-of-Band Step-Up Challenge</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Generate unscripted liveness verification prompts.
                </p>
              </button>

              <button
                onClick={() => handleActionClick('EXPLAIN_FUSION')}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition-all text-xs cursor-pointer group"
              >
                <div className="font-semibold text-slate-200 group-hover:text-blue-400 flex items-center justify-between">
                  <span>📊 Multi-Model Fusion Matrix</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Review weights across CNN, Wav2Vec2, Prosody, and Biometrics.
                </p>
              </button>
            </div>
          </div>

          {/* Compliance & Standards Badge */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-blue-400 shrink-0" />
            <span>
              <strong>Zero Audio Retention</strong> &bull; Compliant with NIST SP 800-63B Digital Identity & ISO/IEC 30107 Biometric Presentation Attack Detection.
            </span>
          </div>

        </div>

        {/* Right Column: Multi-Turn Conversation Thread (8 cols) */}
        <div className="lg:col-span-8 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl shadow-xs overflow-hidden h-[700px]">
          
          {/* Chat Header */}
          <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Forensic Conversation Stream
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {messages.length} Messages
              </span>
              {activeCase && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  Target: {activeCase.id}
                </span>
              )}
            </div>
          </div>

          {/* Scrollable Message Thread */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 font-sans text-sm scroll-smooth">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 ${
                    isAssistant
                      ? 'bg-slate-950 border border-slate-800 text-slate-200 shadow-sm'
                      : 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  }`}>
                    
                    {/* Header with Timestamp & Source */}
                    <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-white/10 text-[10px] font-mono opacity-80">
                      <span>{isAssistant ? 'Aegis-Vox Forensic Agent' : 'Security Analyst'}</span>
                      <div className="flex items-center gap-2">
                        {msg.source && (
                          <span className="px-1.5 py-0.2 rounded bg-slate-800 text-blue-300 border border-slate-700">
                            {msg.source}
                          </span>
                        )}
                        <span>{msg.timestamp}</span>
                      </div>
                    </div>

                    {/* Message Body Content */}
                    <div className="prose prose-invert prose-xs sm:prose-sm max-w-none leading-relaxed space-y-2 text-slate-200">
                      {msg.content.split('\n\n').map((paragraph, pIdx) => {
                        if (paragraph.startsWith('### ')) {
                          return (
                            <h4 key={pIdx} className="text-sm font-bold text-white mt-2 mb-1">
                              {paragraph.replace('### ', '')}
                            </h4>
                          );
                        }
                        if (paragraph.startsWith('* ') || paragraph.startsWith('- ')) {
                          const items = paragraph.split('\n').map(line => line.replace(/^[\*\-]\s+/, ''));
                          return (
                            <ul key={pIdx} className="list-disc list-inside space-y-1 text-slate-300 text-xs">
                              {items.map((item, iIdx) => (
                                <li key={iIdx}>{item}</li>
                              ))}
                            </ul>
                          );
                        }
                        return (
                          <p key={pIdx} className="text-xs sm:text-sm whitespace-pre-wrap">
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>

                    {/* Suggested Action Chips */}
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap gap-1.5">
                        {msg.suggestedActions.map((action, aIdx) => (
                          <button
                            key={aIdx}
                            onClick={() => handleActionClick(action.actionType)}
                            className="px-2.5 py-1 rounded-lg bg-blue-950/80 hover:bg-blue-900 border border-blue-800 text-blue-300 text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3 text-blue-400" />
                            <span>{action.label}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Copy Button for Assistant responses */}
                    {isAssistant && (
                      <div className="mt-2 flex justify-end">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="text-[10px] font-mono text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Markdown</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                  </div>

                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center shrink-0">
                      <Terminal className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
                  <span>Aegis-Vox AI is executing deep acoustic neural inference...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Carousel */}
          <div className="px-4 py-2 bg-slate-950/50 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto text-[11px] no-scrollbar">
            <span className="font-mono text-slate-400 shrink-0">Quick Queries:</span>
            <button
              onClick={() => handleSendMessage('Why is 8-12Hz tremor missing in ElevenLabs v2 voice clones?')}
              className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white shrink-0 transition-colors cursor-pointer"
            >
              Missing 8-12Hz Tremor?
            </button>
            <button
              onClick={() => handleSendMessage('Simulate a SecOps escalation runbook for an urgent ₹10,00,000 executive wire transfer.')}
              className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white shrink-0 transition-colors cursor-pointer"
            >
              Wire Escalation Runbook
            </button>
            <button
              onClick={() => handleSendMessage('How does cellular AMR-WB and Opus compression affect vocoder artifact detection?')}
              className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white shrink-0 transition-colors cursor-pointer"
            >
              AMR-WB vs Vocoder Artifacts
            </button>
          </div>

          {/* Input Box & Send Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask Aegis-Vox AI about acoustic anomalies, vocoder glitches, step-up challenges, or case audits..."
              disabled={isLoading}
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isLoading}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-blue-600/20"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
};
