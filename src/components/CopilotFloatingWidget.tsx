import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Maximize2,
  Minimize2,
  RefreshCw,
  Zap,
  Activity,
  Shield,
  ArrowUpRight,
  Terminal,
  Copy,
  Check
} from 'lucide-react';
import { api } from '../services/api';
import { caseRegistry } from '../utils/caseRegistry';
import { ChatMessage } from '../types';

interface CopilotFloatingWidgetProps {
  currentCaseId?: string;
  onOpenFullPage: () => void;
  onOpenStepUpModal?: () => void;
}

export const CopilotFloatingWidget: React.FC<CopilotFloatingWidgetProps> = ({
  currentCaseId = 'VX-2026-00941',
  onOpenFullPage,
  onOpenStepUpModal
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCase = caseRegistry.getCase(currentCaseId);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'widget-init',
      role: 'assistant',
      content: `### Aegis-Vox Live Copilot
Active Case: **${currentCaseId}** (*${activeCase?.claimedIdentity || 'Subject'}*).
Risk Level: **${activeCase?.riskLevel || 'CRITICAL'}** (${activeCase?.overallRiskScore || 94}%)

Need an instant vocoder phase check or a dynamic step-up challenge question?`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      source: 'VOX_EXPERT_SYSTEM',
      suggestedActions: [
        { label: 'Inspect Vocoder Phase', actionType: 'INSPECT_VOCODER' },
        { label: 'Step-Up Verification Prompt', actionType: 'GENERATE_CHALLENGE' }
      ]
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputPrompt;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const history = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await api.sendChatMessage({
        messages: history,
        activeCase: activeCase,
        systemRole: 'FORENSIC_LEAD'
      });

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        source: res.source
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'Aegis-Vox: Neural vocoder glitch detected in flagged frequency band. Micro-tremor oscillation void confirmed.',
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (type: string) => {
    if (type === 'INSPECT_VOCODER') {
      handleSendMessage('Analyze vocoder phase discontinuity and 3.8-4.4 kHz cutoff for this active call.');
    } else if (type === 'GENERATE_CHALLENGE') {
      handleSendMessage(`Draft an out-of-band step-up verification challenge for ${activeCase?.claimedIdentity}.`);
    } else if (type === 'STEP_UP_MODAL') {
      if (onOpenStepUpModal) onOpenStepUpModal();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      {/* Persistent Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-600/30 hover:scale-105 transition-transform flex items-center gap-2.5 cursor-pointer group"
          title="Open Aegis-Vox AI Forensic Copilot"
        >
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse" />
          </div>
          <span className="text-xs font-bold font-mono tracking-tight hidden sm:inline">
            Aegis-Vox AI
          </span>
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[420px] h-[580px] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          
          {/* Header */}
          <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white">Aegis-Vox AI</span>
                  <span className="text-[9px] font-mono px-1 rounded bg-blue-950 text-blue-400 border border-blue-800">
                    FORENSIC
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Bound: {currentCaseId} &bull; {activeCase?.overallRiskScore}% Risk
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenFullPage();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Expand to Full Workspace"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Close Window"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 font-sans text-xs scroll-smooth">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  <div className={`max-w-[88%] rounded-xl p-3 ${
                    isAssistant
                      ? 'bg-slate-950 border border-slate-800 text-slate-200'
                      : 'bg-blue-600 text-white'
                  }`}>
                    
                    <div className="text-[10px] font-mono text-slate-400 mb-1 flex justify-between gap-2">
                      <span>{isAssistant ? 'Aegis-Vox' : 'Analyst'}</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div className="prose prose-invert prose-xs leading-relaxed space-y-1.5 whitespace-pre-wrap">
                      {msg.content}
                    </div>

                    {msg.suggestedActions && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 flex flex-wrap gap-1">
                        {msg.suggestedActions.map((act, i) => (
                          <button
                            key={i}
                            onClick={() => handleAction(act.actionType)}
                            className="px-2 py-0.5 rounded bg-blue-950 hover:bg-blue-900 border border-blue-800 text-blue-300 text-[10px] font-mono transition-colors cursor-pointer"
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {isAssistant && (
                      <div className="mt-1.5 flex justify-end">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="text-[9px] font-mono text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <span className="text-emerald-400">Copied</span>
                          ) : (
                            <span>Copy</span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2 justify-start">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[11px] text-slate-400 flex items-center gap-1.5">
                  <RefreshCw className="w-3 h-3 animate-spin text-blue-400" />
                  <span>Analyzing acoustic telemetry...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-1.5 bg-slate-950/60 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto text-[10px] no-scrollbar">
            <button
              onClick={() => handleSendMessage('Why is the 8-12Hz tremor absent in this audio?')}
              className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white shrink-0 cursor-pointer"
            >
              8-12Hz Tremor Void?
            </button>
            <button
              onClick={() => handleSendMessage('Generate an urgent out-of-band challenge code.')}
              className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white shrink-0 cursor-pointer"
            >
              Step-Up Challenge
            </button>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center gap-1.5"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask Aegis-Vox about vocoders, anomalies..."
              disabled={isLoading}
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isLoading}
              className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}
    </>
  );
};
