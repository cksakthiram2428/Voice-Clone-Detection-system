import React, { useState } from 'react';
import { ThreatMode } from './AcousticCanvas3D';

interface LayerExploder3DProps {
  onSelectLayer: (layerIdx: number) => void;
  onModeChange: (mode: ThreatMode) => void;
}

const LAYERS = [
  {
    index: '01',
    title: 'Vocoder phase stitching',
    category: 'Phase forensic analysis',
    description:
      'Isolates neural vocoder frame stitching discontinuities found in ElevenLabs, HiFi-GAN, and MelGAN where phase breaks cluster between 3.8 and 4.4 kHz.',
    stat: '< 0.08 rad',
    statLabel: 'Max tolerated phase delta',
    targets: 'ElevenLabs, RVC, Chatterbox',
    weight: '30%'
  },
  {
    index: '02',
    title: 'Laryngeal micro-tremor',
    category: 'Biophysical muscle dynamics',
    description:
      'Measures involuntary human vocal fold tremor in the 8–12 Hz band. Synthetic generators flatten or interpolate pitch contours, revealing artificial origin.',
    stat: '9.8 Hz vs 0.4 Hz',
    statLabel: 'Human vs synthetic tremor',
    targets: 'Tortoise, VALL-E, OpenVoice',
    weight: '25%'
  },
  {
    index: '03',
    title: 'Diffusion noise floor',
    category: 'Spectral texture analysis',
    description:
      'Evaluates background acoustic decay for dry latent residuals. Live microphones carry room reverberation absent in direct neural inference.',
    stat: '−64 dB',
    statLabel: 'Room decay delta',
    targets: 'StyleTTS2, F5-TTS',
    weight: '20%'
  },
  {
    index: '04',
    title: 'Bayesian decision fusion',
    category: 'Multi-model ensemble',
    description:
      'Combines spectrogram classifiers, Wav2Vec2 representations, prosody variance, and enrolled speaker distance into one calibrated posterior score.',
    stat: '< 3.8%',
    statLabel: 'Equal error rate',
    targets: 'Real-time hybrid attacks',
    weight: '25%'
  }
];

export const LayerExploder3D: React.FC<LayerExploder3DProps> = ({
  onSelectLayer,
  onModeChange,
}) => {
  const [activeLayer, setActiveLayer] = useState<number>(0);

  const handleSelect = (index: number) => {
    setActiveLayer(index);
    onSelectLayer(index);
    onModeChange(index === 0 ? 'vocoder_glitch' : index === 1 ? 'deepfake' : 'layer_inspect');
  };

  const current = LAYERS[activeLayer];

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <h2
          className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-medium tracking-[-0.015em] leading-[1.12] text-[#0D211F] max-w-lg"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          Four layers of inspection.
        </h2>
        <p className="text-[16px] leading-[1.65] text-[#344C49] max-w-md">
          Each audio frame passes through physical, neurological, and spectral checks in parallel.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 divide-y divide-[#0D211F]/12 border-t border-b border-[#0D211F]/12">
          {LAYERS.map((layer, idx) => {
            const isActive = activeLayer === idx;
            return (
              <button
                key={layer.index}
                type="button"
                onClick={() => handleSelect(idx)}
                className="w-full py-5 text-left flex items-baseline justify-between gap-4 group cursor-pointer transition-colors"
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className={`text-[13px] tabular-nums ${
                      isActive ? 'text-[#0B7A6B] font-semibold' : 'text-[#566E6A]'
                    }`}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {layer.index}.
                  </span>
                  <span
                    className={`text-[18px] tracking-[-0.01em] transition-colors ${
                      isActive
                        ? 'text-[#0D211F] font-medium'
                        : 'text-[#566E6A] group-hover:text-[#0D211F]'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {layer.title}
                  </span>
                </div>
                <span
                  className={`text-[13px] tabular-nums shrink-0 ${
                    isActive ? 'text-[#0B7A6B] font-medium' : 'text-[#566E6A]'
                  }`}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {layer.weight}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 space-y-6 lg:pl-8">
          <div className="text-[13px] text-[#566E6A]">
            {current.category} · Weight {current.weight}
          </div>

          <h3
            className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.015em] leading-[1.18] text-[#0D211F]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {current.title}
          </h3>

          <p className="text-[17px] leading-[1.68] text-[#344C49] max-w-xl">
            {current.description}
          </p>

          <div className="pt-6 border-t border-[#0D211F]/12 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div className="text-[13px] text-[#566E6A]">{current.statLabel}</div>
              <div
                className="text-2xl font-medium text-[#0B7A6B] mt-1 tabular-nums"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {current.stat}
              </div>
            </div>
            <div>
              <div className="text-[13px] text-[#566E6A]">Primary targets</div>
              <div className="text-[15px] font-medium text-[#0D211F] mt-1">
                {current.targets}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
