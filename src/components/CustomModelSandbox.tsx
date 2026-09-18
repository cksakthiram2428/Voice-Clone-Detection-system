import React, { useState, useRef, useEffect } from 'react';
import { 
  UploadCloud, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  Zap, 
  Play, 
  Trash2, 
  Activity, 
  FileCode, 
  Layers, 
  ShieldCheck, 
  Sparkles,
  RefreshCw,
  Check
} from 'lucide-react';
import { 
  loadONNXModelFromArrayBuffer, 
  loadModelByName,
  getAvailablePreloadedModels,
  runONNXInference, 
  getActiveONNXModel, 
  unloadONNXModel, 
  LoadedONNXModel, 
  ONNXInferenceResult,
  PreloadedModelMeta
} from '../utils/onnxRunner';

export const CustomModelSandbox: React.FC = () => {
  const [model, setModel] = useState<LoadedONNXModel | null>(() => getActiveONNXModel());
  const [preloadedList, setPreloadedList] = useState<PreloadedModelMeta[]>(() => getAvailablePreloadedModels());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [inferenceResult, setInferenceResult] = useState<ONNXInferenceResult | null>(null);
  const [runningInference, setRunningInference] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateList = () => {
      setPreloadedList(getAvailablePreloadedModels());
      setModel(getActiveONNXModel());
    };
    updateList();
    const interval = setInterval(updateList, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleSelectPreloaded = async (fileName: string) => {
    setLoading(true);
    setError(null);
    setInferenceResult(null);
    try {
      const loaded = await loadModelByName(fileName);
      setModel(loaded);
      setPreloadedList(getAvailablePreloadedModels());
      // Run quick dry-run test
      const testResult = await runONNXInference();
      setInferenceResult(testResult);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to switch model';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file.name.endsWith('.onnx')) {
      setError('Please upload a valid .onnx file (e.g., spectrogram_cnn.onnx or wav2vec2_clonedetect.onnx).');
      return;
    }

    setLoading(true);
    setError(null);
    setInferenceResult(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const loaded = await loadONNXModelFromArrayBuffer(arrayBuffer, file.name);
      setModel(loaded);
      setPreloadedList(getAvailablePreloadedModels());
      
      // Run quick dry-run test
      const testResult = await runONNXInference();
      setInferenceResult(testResult);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to initialize ONNX model runtime.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleUnload = () => {
    unloadONNXModel();
    setModel(null);
    setInferenceResult(null);
    setError(null);
    setPreloadedList(getAvailablePreloadedModels());
  };

  const handleRunInference = async (presetType: 'synthetic' | 'authentic' | 'random') => {
    if (!model) return;
    setRunningInference(true);
    try {
      const totalElements = 128 * 512;
      const customBuffer = new Float32Array(totalElements);
      
      if (presetType === 'synthetic') {
        // High harmonic energy in high-frequency bins (vocoder signature)
        for (let m = 0; m < 128; m++) {
          for (let t = 0; t < 512; t++) {
            const idx = m * 512 + t;
            if (m > 85) {
              customBuffer[idx] = 2.4 + Math.random() * 0.8; // High frequency peak
            } else {
              customBuffer[idx] = -1.0 + Math.random() * 0.2;
            }
          }
        }
      } else if (presetType === 'authentic') {
        // Natural exponential decay across formants
        for (let m = 0; m < 128; m++) {
          for (let t = 0; t < 512; t++) {
            const idx = m * 512 + t;
            customBuffer[idx] = Math.exp(-m / 24) * 3.0 + (Math.random() - 0.5) * 0.4;
          }
        }
      } else {
        for (let i = 0; i < totalElements; i++) {
          customBuffer[i] = (Math.random() - 0.5) * 2.0;
        }
      }

      const res = await runONNXInference(customBuffer);
      setInferenceResult(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Inference execution failed.';
      setError(msg);
    } finally {
      setRunningInference(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                ONNX Neural Inference Sandbox
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Integrated & Verified
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Run custom trained deepfake classifiers (<code className="text-blue-300">spectrogram_cnn.onnx</code> and <code className="text-emerald-300">wav2vec2_clonedetect.onnx</code>) directly inside WebAssembly.
            </p>
          </div>
        </div>

        {model && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleUnload}
              className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Unload Active Model
            </button>
          </div>
        )}
      </div>

      {/* Pre-installed Downloaded Models Selector */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
          Integrated Model Checkpoints
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {preloadedList.map((m) => {
            const isActive = model?.name === m.fileName;
            return (
              <div
                key={m.fileName}
                onClick={() => handleSelectPreloaded(m.fileName)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isActive
                    ? 'border-blue-500 bg-blue-950/40 ring-1 ring-blue-500 shadow-md'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-950/90'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-lg mt-0.5 ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-100">{m.displayName}</span>
                      {isActive && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-blue-500 text-white">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{m.fileName} &bull; {m.sizeKB} KB</p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1.5">
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800 text-emerald-400 font-semibold border border-slate-700">
                    Ready
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Model Loading State or Drag-and-Drop Area */}
      {!model ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            isDragOver 
              ? 'border-blue-500 bg-blue-950/30 scale-[1.01]' 
              : 'border-slate-700 hover:border-slate-500 bg-slate-950/40 hover:bg-slate-950/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".onnx"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-blue-400 shadow-inner">
              <UploadCloud className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Drag & Drop custom <span className="text-blue-400 font-mono">.onnx</span> model here
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                or click to browse from your downloads folder
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
              <span className="flex items-center gap-1">
                <FileCode className="w-3.5 h-3.5" /> Tensor: [1, 1, 128, 512]
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> &lt;5ms Latency
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Loaded Model Dashboard & Benchmark Controller */
        <div className="space-y-4">
          {/* Model Status Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-400">Active Model</span>
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="text-sm font-bold text-white truncate">{model.name}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 block">
                {(model.sizeBytes / 1024).toFixed(1)} KB &bull; WebAssembly / SIMD
              </span>
            </div>

            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-400">Input / Output Graph</span>
              <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
                <Layers className="w-3.5 h-3.5" />
                <span>{model.inputNames[0] || 'mel_spec'} &rarr; {model.outputNames[0] || 'confidence_score'}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 block">
                Shape: [1, 1, 128, 512] Log-Mel
              </span>
            </div>

            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-400">Model Runtime Health</span>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Active & In-Memory</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 block">
                Initialized: {model.loadedAt.toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* Real-Time Test Trigger Controls */}
          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-400" />
                Execute Live ONNX Inference Test
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleRunInference('synthetic')}
                  disabled={runningInference}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  <Play className="w-3 h-3" />
                  Test Synthetic Vocoder
                </button>
                <button
                  onClick={() => handleRunInference('authentic')}
                  disabled={runningInference}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  <Play className="w-3 h-3" />
                  Test Natural Voice
                </button>
                <button
                  onClick={() => handleRunInference('random')}
                  disabled={runningInference}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className="w-3 h-3" />
                  Random Sample
                </button>
              </div>
            </div>

            {/* Inference Outcome Display */}
            {inferenceResult && (
              <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-400 block">Deepfake Risk Probability</span>
                  <span className={`text-xl font-mono font-black ${
                    inferenceResult.syntheticProbability >= 60 ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    {inferenceResult.syntheticProbability}%
                  </span>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-400 block">Authentic Score</span>
                  <span className="text-xl font-mono font-black text-slate-200">
                    {inferenceResult.realScore}%
                  </span>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-400 block">Execution Latency</span>
                  <span className="text-xl font-mono font-black text-blue-400 flex items-center gap-1">
                    <Zap className="w-4 h-4 text-blue-400" />
                    {inferenceResult.inferenceTimeMs} ms
                  </span>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 flex flex-col justify-center">
                  <span className="text-[10px] font-mono text-slate-400 block mb-1">Classifier Status</span>
                  <span className={`px-2 py-1 rounded text-center text-xs font-mono font-bold border ${
                    inferenceResult.isAnomaly
                      ? 'bg-rose-950/80 border-rose-700 text-rose-300'
                      : 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                  }`}>
                    {inferenceResult.statusTag}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

