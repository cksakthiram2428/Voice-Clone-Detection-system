import React, { useState } from 'react';
import { Layers, Cpu, AudioWaveform, Shield, Activity, Search, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ThreatMode } from './AcousticCanvas3D';

interface LayerExploder3DProps {
  onSelectLayer: (layerIdx: number) => void;
  onModeChange: (mode: ThreatMode) => void;
}

export const LayerExploder3D: React.FC<LayerExploder3DProps> = ({
  onSelectLayer,
  onModeChange,
}) => {
  const [activeLayer, setActiveLayer] = useState<number>(0);

  const layers = [
    {
      id: 'LAYER-1',
      title: 'Neural Vocoder Artifacts (3.8–4.4 kHz)',
      category: 'Phase Forensic Analysis',
      description: 'Dissects neural vocoder frame stitching anomalies found in ElevenLabs, HiFi-GAN, and MelGAN architectures where phase discontinuities cluster at upper frequency bands.',
      stat: '< 0.08 rad Tolerated',
      statLabel: 'Max Phase Delta',
      threatTarget: 'ElevenLabs, RVC, Chatterbox',
      confidence: '99.1%'
    },
    {
      id: 'LAYER-2',
      title: 'Laryngeal Micro-Tremor (8–12 Hz Void)',
      category: 'Biophysical Muscle Dynamics',
      description: 'Monitors involuntary human vocal fold muscular tremors (8–12 Hz). Synthetic clones produce unnaturally flat or mathematically interpolated pitch contours, exposing the synthetic generator.',
      stat: '0.4 Hz vs 9.8 Hz Human',
      statLabel: 'Tremor Variance',
      threatTarget: 'Tortoise, VALL-E, OpenVoice',
      confidence: '98.4%'
    },
    {
      id: 'LAYER-3',
      title: 'Diffusion Noise Floor & Latent Space',
      category: 'Spectrogram Texture Analysis',
      description: 'Evaluates the acoustic noise floor for diffusion model latent residuals (StyleTTS2, AudioCraft). Real microphone inputs feature room reverberation not captured in dry synthetic inference.',
      stat: '-64 dB Reverb Delta',
      statLabel: 'Room Floor Decay',
      threatTarget: 'StyleTTS2, F5-TTS',
      confidence: '97.8%'
    },
    {
      id: 'LAYER-4',
      title: 'Multi-Model Bayesian Ensemble',
      category: 'Ensemble Decision Fusion',
      description: 'Calculates the real-time posterior probability matrix fusing CNN spectrogram classifiers (30%), Wav2Vec2 transformers (25%), prosody metrics (20%), and biometric cosine distance (15%).',
      stat: '< 3.8% EER',
      statLabel: 'Equal Error Rate',
      threatTarget: 'Real-Time Hybrid Attacks',
      confidence: '99.9%'
    }
  ];

  const handleLayerClick = (index: number) => {
    setActiveLayer(index);
    onSelectLayer(index);
    onModeChange(index === 0 ? 'vocoder_glitch' : index === 1 ? 'deepfake' : 'layer_inspect');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">
            Zero-Trust Architectural Layers
          </span>
          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How VoxShield Catches Real-Time Clones
          </h3>
        </div>
        <p className="text-xs text-slate-400 max-w-md">
          Continuous multi-spectral inspection examining acoustic physics, neurological tremors, and neural vocoder mathematical fingerprints.
        </p>
      </div>

      {/* Interactive Layer Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {layers.map((layer, idx) => (
          <button
            key={layer.id}
            onClick={() => handleLayerClick(idx)}
            className={`p-4 rounded-2xl text-left border transition-all cursor-pointer relative overflow-hidden ${
              activeLayer === idx
                ? 'bg-slate-900 border-blue-500/80 shadow-lg shadow-blue-500/10'
                : 'bg-slate-950/70 border-slate-800/80 hover:bg-slate-900/60 hover:border-slate-700'
            }`}
          >
            {activeLayer === idx && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
            )}
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono text-slate-500 font-bold">0{idx + 1} &bull; {layer.id}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                activeLayer === idx
                  ? 'bg-blue-950 text-blue-400 border-blue-800 font-bold'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}>
                {layer.confidence}
              </span>
            </div>
            <h4 className={`text-xs font-bold leading-tight line-clamp-2 ${
              activeLayer === idx ? 'text-white' : 'text-slate-300'
            }`}>
              {layer.title}
            </h4>
          </button>
        ))}
      </div>

      {/* Active Layer Deep Dive Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
              <Layers className="w-4 h-4" />
              <span>{layers[activeLayer].category}</span>
            </div>

            <h4 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {layers[activeLayer].title}
            </h4>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {layers[activeLayer].description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
              <div className="flex items-center gap-1.5 text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Primary Target: <strong className="text-slate-200">{layers[activeLayer].threatTarget}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <Activity className="w-4 h-4 text-blue-400" />
                <span>Ensemble Weight: <strong className="text-slate-200">{activeLayer === 0 ? '30%' : activeLayer === 1 ? '25%' : activeLayer === 2 ? '20%' : '25%'}</strong></span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="text-[10px] font-mono text-slate-400 uppercase">
              {layers[activeLayer].statLabel}
            </div>
            <div className="text-2xl font-bold font-mono text-blue-400">
              {layers[activeLayer].stat}
            </div>
            <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${90 - activeLayer * 6}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Calibrated against NIST SRE and in-the-wild neural vocoder benchmarks.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
