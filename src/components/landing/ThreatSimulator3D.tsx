import React, { useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { ThreatMode } from './AcousticCanvas3D';

interface ThreatSimulator3DProps {
  onModeChange: (mode: ThreatMode) => void;
  onSetAudioActivity: (level: number) => void;
}

export const ThreatSimulator3D: React.FC<ThreatSimulator3DProps> = ({
  onModeChange,
  onSetAudioActivity,
}) => {
  const [selectedSample, setSelectedSample] = useState<'GENUINE' | 'DEEPFAKE'>('GENUINE');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const handleSelect = (sample: 'GENUINE' | 'DEEPFAKE') => {
    setSelectedSample(sample);
    if (sample === 'GENUINE') {
      onModeChange('genuine');
      onSetAudioActivity(0.7);
    } else {
      onModeChange('deepfake');
      onSetAudioActivity(0.95);
    }
  };

  const togglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    onSetAudioActivity(nextState ? (selectedSample === 'GENUINE' ? 0.75 : 1.0) : 0.2);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-xl space-y-3">
          <h2
            className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-medium tracking-[-0.015em] leading-[1.12] text-[#0D211F]"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            Compare real and cloned speech.
          </h2>
          <p className="text-[16px] leading-[1.65] text-[#344C49]">
            Toggle between an authentic executive call and a neural voice clone to inspect phase continuity and vocal fold tremor.
          </p>
        </div>

        <div
          className="inline-flex items-center border-b border-[#0D211F]/16 self-start md:self-auto"
          role="tablist"
          aria-label="Audio sample selection"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedSample === 'GENUINE'}
            onClick={() => handleSelect('GENUINE')}
            className={`px-4 py-2.5 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedSample === 'GENUINE'
                ? 'text-[#0B7A6B] border-b-2 border-[#0B7A6B] -mb-[1px]'
                : 'text-[#566E6A] hover:text-[#0D211F]'
            }`}
          >
            Genuine Voice
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedSample === 'DEEPFAKE'}
            onClick={() => handleSelect('DEEPFAKE')}
            className={`px-4 py-2.5 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedSample === 'DEEPFAKE'
                ? 'text-[#9F1239] border-b-2 border-[#9F1239] -mb-[1px]'
                : 'text-[#566E6A] hover:text-[#0D211F]'
            }`}
          >
            Neural Clone
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-2">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#0D211F]/12">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlay}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer shrink-0 ${
                  selectedSample === 'GENUINE'
                    ? 'bg-[#0B7A6B] hover:bg-[#086055]'
                    : 'bg-[#9F1239] hover:bg-[#881337]'
                }`}
                aria-label={isPlaying ? 'Pause sample' : 'Play sample'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <div>
                <div className="text-[15px] font-medium text-[#0D211F]">
                  {selectedSample === 'GENUINE'
                    ? 'Executive Authorization Stream'
                    : 'Impersonation Stream (HiFi-GAN / RVC)'}
                </div>
                <div className="text-[13px] text-[#566E6A]">
                  {selectedSample === 'GENUINE'
                    ? '48 kHz · Organic glottal phonation'
                    : '24 kHz · Diffusion vocoder resynthesis'}
                </div>
              </div>
            </div>

            <span
              className={`text-[13px] font-medium tabular-nums whitespace-nowrap ${
                selectedSample === 'GENUINE' ? 'text-[#0B7A6B]' : 'text-[#9F1239]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {selectedSample === 'GENUINE' ? '99.4% Human' : '98.7% Clone'}
            </span>
          </div>

          <div className="h-36 flex items-end gap-1.5 pt-4 pb-2 border-b border-[#0D211F]/12">
            {Array.from({ length: 32 }).map((_, i) => {
              const isVocoderBand = i >= 14 && i <= 19;
              let heightPct =
                selectedSample === 'GENUINE'
                  ? Math.sin((i / 31) * Math.PI) * (isPlaying ? 88 : 54) + ((i * 17) % 14)
                  : isVocoderBand
                  ? isPlaying
                    ? 98
                    : 86
                  : Math.sin((i / 31) * Math.PI) * (isPlaying ? 46 : 28) + ((i * 7) % 8);
              heightPct = Math.max(10, Math.min(100, heightPct));

              return (
                <div
                  key={i}
                  className={`flex-1 rounded-t-xs transition-all duration-200 ${
                    selectedSample === 'GENUINE'
                      ? 'bg-[#0B7A6B]/85'
                      : isVocoderBand
                      ? 'bg-[#9F1239]'
                      : 'bg-[#0D211F]/35'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>

          <div
            className="flex justify-between text-[12px] text-[#566E6A] tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            <span>0 Hz</span>
            <span className={selectedSample === 'DEEPFAKE' ? 'text-[#9F1239] font-medium' : ''}>
              {selectedSample === 'DEEPFAKE' ? '3.8–4.4 kHz phase spike' : '3.8 kHz formant'}
            </span>
            <span>8,000 Hz</span>
          </div>
        </div>

        <div className="lg:col-span-5 divide-y divide-[#0D211F]/12 border-t border-b border-[#0D211F]/12">
          <div className="py-4 flex items-baseline justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0D211F]">Laryngeal tremor</div>
              <div className="text-[13px] text-[#566E6A]">Vocal fold oscillation</div>
            </div>
            <div
              className={`text-[15px] font-medium tabular-nums ${
                selectedSample === 'GENUINE' ? 'text-[#0B7A6B]' : 'text-[#9F1239]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {selectedSample === 'GENUINE' ? '10.4 Hz' : '0.4 Hz'}
            </div>
          </div>

          <div className="py-4 flex items-baseline justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0D211F]">Phase discontinuity</div>
              <div className="text-[13px] text-[#566E6A]">Frame stitching delta</div>
            </div>
            <div
              className={`text-[15px] font-medium tabular-nums ${
                selectedSample === 'GENUINE' ? 'text-[#0B7A6B]' : 'text-[#9F1239]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {selectedSample === 'GENUINE' ? '0.04 rad' : '1.82 rad'}
            </div>
          </div>

          <div className="py-4 flex items-baseline justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0D211F]">Formant drift (F2)</div>
              <div className="text-[13px] text-[#566E6A]">Biometric variance</div>
            </div>
            <div
              className={`text-[15px] font-medium tabular-nums ${
                selectedSample === 'GENUINE' ? 'text-[#0B7A6B]' : 'text-[#9F1239]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {selectedSample === 'GENUINE' ? '+4 Hz' : '+142 Hz'}
            </div>
          </div>

          <div className="py-4 flex items-baseline justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium text-[#0D211F]">Inference latency</div>
              <div className="text-[13px] text-[#566E6A]">In-memory edge timing</div>
            </div>
            <div
              className="text-[15px] font-medium tabular-nums text-[#0D211F]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              142 ms
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
