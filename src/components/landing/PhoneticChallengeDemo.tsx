import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';

const CHALLENGES = [
  {
    phrase: 'Authorize wire delta 9-bravo without pausing before seven.',
    signature: 'Rapid fricatives with zero pipeline buffer delay',
    humanMs: 165,
    botMs: 482,
    trap: 'Unscripted phonetic transition'
  },
  {
    phrase: 'State your corporate employee ID backwards starting from eight.',
    signature: 'Natural spontaneous hesitation cadence',
    humanMs: 210,
    botMs: 620,
    trap: 'Live reasoning latency tripwire'
  },
  {
    phrase: 'Whisper your branch code three times with rising intonation.',
    signature: 'Turbulent unvoiced glottal airflow',
    humanMs: 140,
    botMs: 510,
    trap: 'Unvoiced vocoder breakdown'
  }
];

export const PhoneticChallengeDemo: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<'HUMAN' | 'BOT' | null>(null);

  const active = CHALLENGES[index];

  const runSimulation = (type: 'HUMAN' | 'BOT') => {
    setSimulating(true);
    setResult(null);
    window.setTimeout(() => {
      setSimulating(false);
      setResult(type);
    }, 520);
  };

  const rotatePhrase = () => {
    setIndex((prev) => (prev + 1) % CHALLENGES.length);
    setResult(null);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-xl space-y-3">
          <h2
            className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-medium tracking-[-0.015em] leading-[1.12] text-[#0D211F]"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            The 350 ms live response test.
          </h2>
          <p className="text-[16px] leading-[1.65] text-[#344C49]">
            When a call looks suspicious, analysts issue a spontaneous prompt that real-time voice conversion pipelines cannot synthesize fast enough.
          </p>
        </div>

        <button
          type="button"
          onClick={rotatePhrase}
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0D211F] underline underline-offset-8 decoration-[#0D211F]/30 hover:decoration-[#0B7A6B] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New prompt</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pt-2">
        <div className="lg:col-span-7 space-y-6">
          <blockquote
            className="text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.35] text-[#0D211F] border-t border-b border-[#0D211F]/12 py-7"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            &ldquo;{active.phrase}&rdquo;
          </blockquote>

          <div className="text-[14px] text-[#566E6A]">
            {active.trap} · {active.signature}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => runSimulation('HUMAN')}
              disabled={simulating}
              className="px-5 py-2.5 rounded-full bg-[#0B7A6B] hover:bg-[#086055] text-white text-[14px] font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test human speaker
            </button>
            <button
              type="button"
              onClick={() => runSimulation('BOT')}
              disabled={simulating}
              className="px-5 py-2.5 rounded-full border border-[#9F1239] text-[#9F1239] hover:bg-[#9F1239] hover:text-white text-[14px] font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test voice bot
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-[13px] text-[#344C49]">
                <span>Human baseline</span>
                <span className="tabular-nums font-medium text-[#0B7A6B]" style={{ fontFamily: 'var(--font-mono)' }}>
                  {active.humanMs} ms
                </span>
              </div>
              <div className="w-full h-[4px] rounded-full bg-[#0D211F]/10 overflow-hidden">
                <div
                  className="h-full bg-[#0B7A6B] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (active.humanMs / 650) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[13px] text-[#344C49]">
                <span>Clone pipeline</span>
                <span
                  className="tabular-nums font-medium text-[#9F1239]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {active.botMs} ms
                </span>
              </div>
              <div className="w-full h-[4px] rounded-full bg-[#0D211F]/10 overflow-hidden">
                <div
                  className="h-full bg-[#9F1239] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (active.botMs / 650) * 100)}%` }}
                />
              </div>
            </div>

            <div
              className="text-[12px] text-[#566E6A] pt-1 tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Threshold limit: 350 ms
            </div>
          </div>

          {result && (
            <div className="pt-4 border-t border-[#0D211F]/12 text-[14px] leading-relaxed">
              {result === 'HUMAN' ? (
                <p className="text-[#0B7A6B]">
                  <strong>Verified human.</strong> Responded in {active.humanMs} ms with continuous organic glottal resonance.
                </p>
              ) : (
                <p className="text-[#9F1239]">
                  <strong>Clone intercepted.</strong> Pipeline stalled at {active.botMs} ms, exceeding the 350 ms threshold.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
