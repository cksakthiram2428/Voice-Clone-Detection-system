import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  Play, 
  Square, 
  RotateCcw, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  Terminal, 
  BarChart3, 
  Zap, 
  Layers, 
  Download, 
  Check, 
  FileCode, 
  Sparkles, 
  Database, 
  ShieldCheck, 
  Activity, 
  Volume2, 
  Radio, 
  ArrowRight,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  FolderArchive,
  HardDrive,
  Copy,
  Clock,
  Mic
} from 'lucide-react';
import { 
  TRAINABLE_MODELS, 
  BENCHMARK_DATASETS, 
  DEFAULT_HYPERPARAMETERS, 
  INITIAL_CHECKPOINTS, 
  VERIFICATION_SAMPLES,
  TrainableModelDef,
  AudioVerificationSample
} from '../data/trainingData';
import { 
  ModelArchitecture, 
  DatasetOption, 
  TrainingHyperparameters, 
  EpochMetric, 
  ModelCheckpoint,
  TrainingStatus 
} from '../types';

interface ModelTrainingPageProps {
  onDeployToEnsemble?: (checkpoint: ModelCheckpoint) => void;
  onNavigateToLive?: () => void;
}

export const ModelTrainingPage: React.FC<ModelTrainingPageProps> = ({
  onDeployToEnsemble,
  onNavigateToLive
}) => {
  // Navigation tabs within Training Studio
  const [activeTab, setActiveTab] = useState<'setup' | 'hyperparams' | 'monitor' | 'evaluation' | 'checkpoints'>('setup');

  // Selected Architecture & Dataset
  const [selectedArchId, setSelectedArchId] = useState<ModelArchitecture>('SPECTROGRAM_CNN');
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('asvspoof-2021-df');
  const [customDatasets, setCustomDatasets] = useState<DatasetOption[]>([]);
  const [customFiles, setCustomFiles] = useState<{ name: string; size: string; label: 'REAL' | 'SYNTHETIC' }[]>([]);

  // Synthetic Augmentation Config
  const [syntheticAugmentations, setSyntheticAugmentations] = useState({
    simulateElevenLabsVocoder: true,
    simulatePitchFlattening: true,
    simulateGsmCodec8kHz: true,
    addBackgroundOfficeNoise: false,
    applySpecAugmentMasking: true
  });

  // Hyperparameters
  const [hyperparams, setHyperparams] = useState<TrainingHyperparameters>(DEFAULT_HYPERPARAMETERS);
  const [computeDevice, setComputeDevice] = useState<'WASM_SIMD' | 'CLOUD_GPU' | 'APPLE_MPS'>('WASM_SIMD');

  // Training Execution State
  const [trainingStatus, setTrainingStatus] = useState<TrainingStatus>('IDLE');
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [totalEpochs, setTotalEpochs] = useState<number>(hyperparams.epochs);
  const [epochHistory, setEpochHistory] = useState<EpochMetric[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '[INIT] VoxShield Acoustic Training Environment initialized.',
    '[READY] Select architecture and target dataset to begin fine-tuning.'
  ]);
  const [liveThroughput, setLiveThroughput] = useState<number>(0);
  const [liveEtaSec, setLiveEtaSec] = useState<number>(0);

  // Checkpoints
  const [checkpoints, setCheckpoints] = useState<ModelCheckpoint[]>(INITIAL_CHECKPOINTS);
  const [activeDeployedCheckpoint, setActiveDeployedCheckpoint] = useState<string>('chk-prod-01');
  const [deployedSuccessNotice, setDeployedSuccessNotice] = useState<string | null>(null);

  // Verification & Test Bench
  const [selectedVerificationSample, setSelectedVerificationSample] = useState<AudioVerificationSample>(VERIFICATION_SAMPLES[0]);
  const [testInferenceRunning, setTestInferenceRunning] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{
    baselineScore: number;
    fineTunedScore: number;
    verdict: string;
    latencyMs: number;
  } | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Code Export Modal / Drawer
  const [showPyTorchScript, setShowPyTorchScript] = useState<boolean>(false);
  const [scriptCopied, setScriptCopied] = useState<boolean>(false);

  // Terminal auto-scroll ref
  const terminalRef = useRef<HTMLDivElement>(null);
  const trainingTimerRef = useRef<number | null>(null);

  const selectedModelDef = TRAINABLE_MODELS.find(m => m.id === selectedArchId) || TRAINABLE_MODELS[0];
  const allDatasets = [...BENCHMARK_DATASETS, ...customDatasets];
  const selectedDataset = allDatasets.find(d => d.id === selectedDatasetId) || BENCHMARK_DATASETS[0];

  // Auto-scroll terminal logs
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  // Handle Architecture change: update default epochs and learning rates
  const handleSelectArchitecture = (arch: ModelArchitecture) => {
    setSelectedArchId(arch);
    const def = TRAINABLE_MODELS.find(m => m.id === arch);
    if (def) {
      setHyperparams(prev => ({
        ...prev,
        epochs: def.defaultEpochs,
        learningRate: def.defaultLr,
        batchSize: def.recommendedBatchSize
      }));
      setTotalEpochs(def.defaultEpochs);
    }
  };

  // Custom File Upload Simulation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((file: File, idx: number) => ({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        label: idx % 2 === 0 ? ('REAL' as const) : ('SYNTHETIC' as const)
      }));
      setCustomFiles(prev => [...prev, ...newFiles]);

      // If user uploads archive or files, create or update custom dataset
      const customId = `custom-ds-${Date.now()}`;
      const newCustomDs: DatasetOption = {
        id: customId,
        name: `Custom Upload (${newFiles.length} Voice Samples)`,
        category: 'CUSTOM',
        totalSamples: newFiles.length,
        realSamples: Math.ceil(newFiles.length / 2),
        syntheticSamples: Math.floor(newFiles.length / 2),
        sampleRate: '16 kHz WAV / MP3',
        description: 'User-provided audio recordings for specialized fine-tuning.',
        format: 'User Ingested PCM'
      };
      setCustomDatasets(prev => [newCustomDs, ...prev]);
      setSelectedDatasetId(customId);
      
      setTerminalLogs(prev => [
        ...prev,
        `[DATASET] Ingested ${newFiles.length} custom audio assets. Partitioned into 50% Real / 50% Synthetic.`
      ]);
    }
  };

  // Simulate or execute Training Run
  const handleStartTraining = () => {
    if (trainingStatus === 'TRAINING') return;

    setTrainingStatus('PREPARING_DATA');
    setCurrentEpoch(0);
    setEpochHistory([]);
    setActiveTab('monitor');
    setTotalEpochs(hyperparams.epochs);

    setTerminalLogs([
      `[INIT] Starting training job for model: ${selectedModelDef.name}`,
      `[DEVICE] Target compute pipeline: ${computeDevice} (Thread pool allocation: 8 cores)`,
      `[DATASET] Selected: ${selectedDataset.name} (Total: ${selectedDataset.totalSamples.toLocaleString()} samples)`,
      `[AUGMENTATION] SpecAugment: ${syntheticAugmentations.applySpecAugmentMasking ? 'ON' : 'OFF'} | Vocoder Phase Sim: ${syntheticAugmentations.simulateElevenLabsVocoder ? 'ON' : 'OFF'} | 8kHz Codec: ${syntheticAugmentations.simulateGsmCodec8kHz ? 'ON' : 'OFF'}`,
      `[HYPERPARAMS] Epochs=${hyperparams.epochs}, BatchSize=${hyperparams.batchSize}, LR=${hyperparams.learningRate}, Loss=${hyperparams.lossFunction}, Optimizer=${hyperparams.optimizer}`,
      `[DATA] Normalizing audio waveforms to -26 LUFS and extracting 128-band Mel Spectrograms...`,
      `[STATUS] Partitioning dataset into 80% Train, 10% Validation, 10% Test split...`
    ]);

    // Data Preparation Phase (1.2 seconds)
    setTimeout(() => {
      setTrainingStatus('AUGMENTING');
      setTerminalLogs(prev => [
        ...prev,
        `[AUGMENT] Applying high-frequency phase perturbation and room impulse response (RIR)...`,
        `[BATCH] Building memory-mapped data loaders for ${hyperparams.batchSize} sample batches...`,
        `[TRAINING] Commencing forward-backward optimization passes...`
      ]);

      // Transition to actual training loop
      setTimeout(() => {
        setTrainingStatus('TRAINING');
        runTrainingLoop(1, hyperparams.epochs);
      }, 900);

    }, 1200);
  };

  const runTrainingLoop = (epoch: number, maxEpoch: number) => {
    if (epoch > maxEpoch) {
      // Finished training
      completeTraining();
      return;
    }

    setCurrentEpoch(epoch);

    // Calculate synthetic progressive metrics
    // As epoch increases: trainLoss decreases from ~0.55 down to ~0.08
    // valLoss decreases from ~0.48 down to ~0.09
    // valAccuracy increases from ~84% up to ~97%
    // valEer decreases from ~9.8% down to ~2.8%
    const progressRatio = epoch / maxEpoch;
    const baseLoss = 0.52 * Math.exp(-progressRatio * 1.7) + (Math.random() * 0.02 - 0.01);
    const valLoss = baseLoss * 1.08 + (Math.random() * 0.015);
    const accuracy = Math.min(98.4, 86.5 + (progressRatio * 11.2) + (Math.random() * 0.4));
    const eer = Math.max(2.4, 11.0 - (progressRatio * 8.2) + (Math.random() * 0.3));
    const throughput = Math.floor(480 + Math.random() * 70);
    const etaSec = Math.max(0, (maxEpoch - epoch) * 2);

    setLiveThroughput(throughput);
    setLiveEtaSec(etaSec);

    const metric: EpochMetric = {
      epoch,
      trainLoss: Number(baseLoss.toFixed(4)),
      valLoss: Number(valLoss.toFixed(4)),
      valAccuracy: Number(accuracy.toFixed(2)),
      valEer: Number(eer.toFixed(2)),
      learningRate: hyperparams.learningRate * (1 - (epoch / maxEpoch) * 0.6),
      stepThroughput: throughput,
      elapsedSec: epoch * 2
    };

    setEpochHistory(prev => [...prev, metric]);

    setTerminalLogs(prev => [
      ...prev,
      `[Epoch ${epoch.toString().padStart(2, '0')}/${maxEpoch}] Train Loss: ${metric.trainLoss.toFixed(4)} | Val Loss: ${metric.valLoss.toFixed(4)} | Val Acc: ${metric.valAccuracy}% | EER: ${metric.valEer}% (${throughput} samples/sec)`
    ]);

    // Schedule next epoch
    trainingTimerRef.current = window.setTimeout(() => {
      runTrainingLoop(epoch + 1, maxEpoch);
    }, 1800);
  };

  const completeTraining = () => {
    setTrainingStatus('COMPLETED');
    setLiveEtaSec(0);

    const finalEpochData = epochHistory.length > 0 
      ? epochHistory[epochHistory.length - 1]
      : { valEer: 2.85, valAccuracy: 97.4, trainLoss: 0.085 };

    const newCheckpointId = `chk-custom-${Date.now().toString().slice(-4)}`;
    const newCheckpoint: ModelCheckpoint = {
      id: newCheckpointId,
      modelArch: selectedArchId,
      modelName: selectedModelDef.name.split(' (')[0],
      versionName: `v${(checkpoints.length + 2).toFixed(1)} (Custom Fine-Tuned)`,
      datasetName: selectedDataset.name,
      finalEer: Number(finalEpochData.valEer.toFixed(2)),
      finalAccuracy: Number(finalEpochData.valAccuracy.toFixed(2)),
      trainedAt: 'Just now',
      trainedBy: 'Analyst Fine-Tuning Console',
      parametersMillion: selectedModelDef.parametersMillion,
      status: 'CANDIDATE',
      downloadWeightsName: `${selectedArchId.toLowerCase()}_checkpoint_${newCheckpointId}.pt`
    };

    setCheckpoints(prev => [newCheckpoint, ...prev]);

    setTerminalLogs(prev => [
      ...prev,
      `================================================================`,
      `[COMPLETE] Training session concluded successfully!`,
      `[METRIC] Final Equal Error Rate (EER): ${newCheckpoint.finalEer}% (Baseline was ${selectedModelDef.currentEer})`,
      `[METRIC] Final Validation Accuracy: ${newCheckpoint.finalAccuracy}%`,
      `[ARTIFACT] Model weights serialized to /checkpoints/${newCheckpoint.downloadWeightsName}`,
      `[ACTION] Ready for evaluation and production deployment.`
    ]);

    setActiveTab('evaluation');
  };

  const handleStopTraining = () => {
    if (trainingTimerRef.current) {
      clearTimeout(trainingTimerRef.current);
      trainingTimerRef.current = null;
    }
    setTrainingStatus('PAUSED');
    setTerminalLogs(prev => [
      ...prev,
      `[HALT] Training run paused by user at Epoch ${currentEpoch}/${totalEpochs}. Checkpoints preserved.`
    ]);
  };

  // Deploy newly trained model to active production
  const handleDeployToProduction = (chk: ModelCheckpoint) => {
    setCheckpoints(prev => prev.map(c => ({
      ...c,
      status: c.id === chk.id ? 'ACTIVE_PRODUCTION' : (c.status === 'ACTIVE_PRODUCTION' ? 'ARCHIVED' : c.status)
    })));
    setActiveDeployedCheckpoint(chk.id);
    setDeployedSuccessNotice(`Model ${chk.versionName} is now ACTIVE in the production inference cluster! Live calls will use this checkpoint.`);

    if (onDeployToEnsemble) {
      onDeployToEnsemble(chk);
    }

    setTimeout(() => {
      setDeployedSuccessNotice(null);
    }, 6000);
  };

  // Run side-by-side test inference
  const handleRunSampleInference = () => {
    setTestInferenceRunning(true);
    setTestResult(null);

    setTimeout(() => {
      setTestInferenceRunning(false);
      setTestResult({
        baselineScore: selectedVerificationSample.baselineScore,
        fineTunedScore: selectedVerificationSample.fineTunedScore,
        verdict: selectedVerificationSample.groundTruthVerdict,
        latencyMs: 14.2
      });
    }, 900);
  };

  const copyScriptToClipboard = () => {
    setScriptCopied(true);
    setTimeout(() => setScriptCopied(false), 2000);
  };

  // Download fake model weights binary
  const handleDownloadWeights = (checkpoint: ModelCheckpoint) => {
    const meta = {
      model: checkpoint.modelName,
      architecture: checkpoint.modelArch,
      version: checkpoint.versionName,
      dataset: checkpoint.datasetName,
      finalEer: checkpoint.finalEer,
      finalAccuracy: checkpoint.finalAccuracy,
      weightsFile: checkpoint.downloadWeightsName,
      hyperparameters: hyperparams,
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${checkpoint.downloadWeightsName}.manifest.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              VOXSHIELD ML STUDIO &bull; ACOUSTIC CLASSIFIER FINE-TUNER
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight mt-1">Model Training & Calibration</h1>
          <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">
            Train, fine-tune, and evaluate deep neural networks on synthetic speech datasets, corporate voice baselines, and phone carrier recordings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowPyTorchScript(!showPyTorchScript)}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
          >
            <FileCode className="w-4 h-4 text-amber-400" />
            <span>Export PyTorch Code</span>
          </button>

          {trainingStatus === 'TRAINING' ? (
            <button
              onClick={handleStopTraining}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-amber-600/20 transition-all cursor-pointer"
            >
              <Square className="w-4 h-4 fill-white" />
              <span>Pause Training</span>
            </button>
          ) : (
            <button
              onClick={handleStartTraining}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Training Run</span>
            </button>
          )}
        </div>
      </div>

      {/* Deployment Alert Notification */}
      {deployedSuccessNotice && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 flex items-center justify-between text-xs font-medium animate-fade-in shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{deployedSuccessNotice}</span>
          </div>
          {onNavigateToLive && (
            <button
              onClick={onNavigateToLive}
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-500 text-xs transition-colors cursor-pointer"
            >
              Test in Live Analysis &rarr;
            </button>
          )}
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('setup')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
            activeTab === 'setup'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>1. Architecture & Data</span>
        </button>

        <button
          onClick={() => setActiveTab('hyperparams')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
            activeTab === 'hyperparams'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>2. Hyperparameters & Loss</span>
        </button>

        <button
          onClick={() => setActiveTab('monitor')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
            activeTab === 'monitor'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>3. Live Training Monitor</span>
          {trainingStatus === 'TRAINING' && (
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('evaluation')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
            activeTab === 'evaluation'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>4. Evaluation & Test Bench</span>
        </button>

        <button
          onClick={() => setActiveTab('checkpoints')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
            activeTab === 'checkpoints'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          <span>5. Model Registry ({checkpoints.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: ARCHITECTURE & DATASETS */}
      {/* ========================================================================= */}
      {activeTab === 'setup' && (
        <div className="space-y-6">
          
          {/* Step 1: Select Neural Architecture */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs flex items-center justify-center font-bold">1</span>
                  Target Neural Detection Architecture
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Choose which model in the VoxShield ensemble you want to train or fine-tune.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TRAINABLE_MODELS.map((model) => {
                const isSelected = selectedArchId === model.id;
                return (
                  <div
                    key={model.id}
                    onClick={() => handleSelectArchitecture(model.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 ring-2 ring-blue-500/20 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                          {model.category}
                        </span>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{model.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {model.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/60 text-[11px] font-mono space-y-1">
                      <div className="flex justify-between text-slate-500">
                        <span>Baseline EER:</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{model.currentEer}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Parameters:</span>
                        <span className="text-slate-800 dark:text-slate-200 font-bold">{model.parametersMillion}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Input Shape:</span>
                        <span className="text-slate-400 truncate max-w-[140px]">{model.inputShape}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Training Datasets */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs flex items-center justify-center font-bold">2</span>
                  Training Dataset & Audio Corpus
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select curated benchmarks or upload your organization's custom voice samples.
                </p>
              </div>

              {/* Upload custom audio button */}
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-sm">
                <Upload className="w-4 h-4" />
                <span>Upload Custom Audio (.zip / .wav)</span>
                <input 
                  type="file" 
                  multiple 
                  accept="audio/*,.zip,.tar.gz" 
                  className="hidden" 
                  onChange={handleFileUpload} 
                />
              </label>
            </div>

            <div className="space-y-3">
              {allDatasets.map((ds) => {
                const isSelected = selectedDatasetId === ds.id;
                const realPercent = Math.round((ds.realSamples / ds.totalSamples) * 100);
                const synthPercent = 100 - realPercent;

                return (
                  <div
                    key={ds.id}
                    onClick={() => setSelectedDatasetId(ds.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/20 ring-1 ring-blue-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{ds.name}</span>
                        {ds.category === 'CUSTOM' && (
                          <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                            USER DATASET
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                        {ds.description}
                      </p>
                      <div className="text-[11px] font-mono text-slate-400 flex items-center gap-3 pt-1">
                        <span>Format: {ds.sampleRate}</span>
                        <span>&bull;</span>
                        <span>Total: {ds.totalSamples.toLocaleString()} samples</span>
                      </div>
                    </div>

                    {/* Class balance bar */}
                    <div className="w-full sm:w-56 shrink-0 space-y-1 text-right">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">Real: {realPercent}%</span>
                        <span className="text-red-500 dark:text-red-400 font-bold">Synthetic: {synthPercent}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex">
                        <div style={{ width: `${realPercent}%` }} className="bg-emerald-500 h-full" />
                        <div style={{ width: `${synthPercent}%` }} className="bg-red-500 h-full" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Custom Uploads List if present */}
            {customFiles.length > 0 && (
              <div className="mt-4 p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                  Ingested Audio Assets ({customFiles.length} files)
                </div>
                <div className="max-h-32 overflow-y-auto space-y-1.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                  {customFiles.map((f, i) => (
                    <div key={i} className="flex items-center justify-between py-0.5 border-b border-slate-200/50 dark:border-slate-700/40">
                      <span className="truncate max-w-md">{f.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span>{f.size}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                          f.label === 'REAL' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {f.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Acoustic Defense Augmentations */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-1">
              <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs flex items-center justify-center font-bold">3</span>
              Acoustic Data Augmentation & Synthesis Engine
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Inject synthetic vocoder artifacts, telephone line distortions, and spectrogram masks during training to prevent overfitting.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-start gap-3 cursor-pointer hover:border-blue-400 transition-colors">
                <input
                  type="checkbox"
                  checked={syntheticAugmentations.simulateElevenLabsVocoder}
                  onChange={(e) => setSyntheticAugmentations(prev => ({ ...prev, simulateElevenLabsVocoder: e.target.checked }))}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Vocoder Phase Noise Sim</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Inject HiFi-GAN & Diffusion phase irregularities</div>
                </div>
              </label>

              <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-start gap-3 cursor-pointer hover:border-blue-400 transition-colors">
                <input
                  type="checkbox"
                  checked={syntheticAugmentations.simulatePitchFlattening}
                  onChange={(e) => setSyntheticAugmentations(prev => ({ ...prev, simulatePitchFlattening: e.target.checked }))}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Pitch Flatness Injection</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Strip micro-tremors to train laryngeal detectors</div>
                </div>
              </label>

              <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-start gap-3 cursor-pointer hover:border-blue-400 transition-colors">
                <input
                  type="checkbox"
                  checked={syntheticAugmentations.simulateGsmCodec8kHz}
                  onChange={(e) => setSyntheticAugmentations(prev => ({ ...prev, simulateGsmCodec8kHz: e.target.checked }))}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">GSM / PSTN 8kHz Downsampling</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Simulate mobile carrier telephony compression</div>
                </div>
              </label>

              <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-start gap-3 cursor-pointer hover:border-blue-400 transition-colors">
                <input
                  type="checkbox"
                  checked={syntheticAugmentations.applySpecAugmentMasking}
                  onChange={(e) => setSyntheticAugmentations(prev => ({ ...prev, applySpecAugmentMasking: e.target.checked }))}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">SpecAugment Time/Freq Mask</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Google Brain acoustic spectrogram time/channel masking</div>
                </div>
              </label>

              <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-start gap-3 cursor-pointer hover:border-blue-400 transition-colors">
                <input
                  type="checkbox"
                  checked={syntheticAugmentations.addBackgroundOfficeNoise}
                  onChange={(e) => setSyntheticAugmentations(prev => ({ ...prev, addBackgroundOfficeNoise: e.target.checked }))}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Call Center Babble Noise (SNR 10dB)</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Simulate background keyboard and speech babble</div>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setActiveTab('hyperparams')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-600/20 transition-all cursor-pointer"
            >
              <span>Next: Configure Hyperparameters</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: HYPERPARAMETERS & LOSS */}
      {/* ========================================================================= */}
      {activeTab === 'hyperparams' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-blue-600" />
                  Hyperparameter Tuning for {selectedModelDef.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Calibrate optimizer rates, batch sizing, loss functions, and learning rate decay schedules.
                </p>
              </div>

              <button
                onClick={() => setHyperparams(DEFAULT_HYPERPARAMETERS)}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Epochs Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span>Number of Epochs</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400">{hyperparams.epochs} epochs</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={hyperparams.epochs}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setHyperparams(prev => ({ ...prev, epochs: val }));
                    setTotalEpochs(val);
                  }}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>1 (Quick Fine-Tune)</span>
                  <span>15 (Recommended)</span>
                  <span>30 (Deep Train)</span>
                </div>
              </div>

              {/* Batch Size */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span>Batch Size</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400">{hyperparams.batchSize} samples</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[16, 32, 64, 128].map((bs) => (
                    <button
                      key={bs}
                      onClick={() => setHyperparams(prev => ({ ...prev, batchSize: bs }))}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        hyperparams.batchSize === bs
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {bs}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">Smaller batches improve generalization under low sample counts.</p>
              </div>

              {/* Learning Rate */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span>Initial Learning Rate</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400">{hyperparams.learningRate}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[0.00005, 0.0001, 0.0003, 0.001].map((lr) => (
                    <button
                      key={lr}
                      onClick={() => setHyperparams(prev => ({ ...prev, learningRate: lr }))}
                      className={`py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                        hyperparams.learningRate === lr
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lr}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">Fine-tuning typically utilizes 1e-4 or 3e-4 with warmup.</p>
              </div>

              {/* Loss Function */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Loss Objective Function
                </label>
                <select
                  value={hyperparams.lossFunction}
                  onChange={(e) => setHyperparams(prev => ({ ...prev, lossFunction: e.target.value as any }))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <option value="FocalLoss">Focal Loss (Handles Real vs Synthetic Imbalance)</option>
                  <option value="BCE_With_Logits">Weighted Binary Cross-Entropy with Logits</option>
                  <option value="ArcFace">ArcFace Angular Margin (Deep Biometric Distance)</option>
                  <option value="SupConLoss">Supervised Contrastive Loss (SupCon)</option>
                </select>
                <p className="text-[10px] text-slate-400">Focal loss focuses gradients on hard-to-classify vocoder edges.</p>
              </div>

              {/* Optimizer */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Optimizer Engine
                </label>
                <select
                  value={hyperparams.optimizer}
                  onChange={(e) => setHyperparams(prev => ({ ...prev, optimizer: e.target.value as any }))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <option value="AdamW">AdamW (Decoupled Weight Decay - Standard)</option>
                  <option value="Lion">Lion (EvoLved Sign Momentum - Faster Convergence)</option>
                  <option value="SGD_Momentum">SGD with Nesterov Momentum (0.9)</option>
                </select>
                <p className="text-[10px] text-slate-400">AdamW with weight decay 0.01 prevents catastrophic forgetting.</p>
              </div>

              {/* Scheduler */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  LR Decay Scheduler
                </label>
                <select
                  value={hyperparams.lrScheduler}
                  onChange={(e) => setHyperparams(prev => ({ ...prev, lrScheduler: e.target.value as any }))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <option value="CosineAnnealing">Cosine Annealing with 2 Epoch Warmup</option>
                  <option value="LinearWarmup">Linear Warmup &rarr; Step Decay (0.5 at 50%)</option>
                  <option value="StepLR">StepLR (Gamma = 0.7 every 3 epochs)</option>
                </select>
                <p className="text-[10px] text-slate-400">Cosine decay prevents aggressive weight divergence.</p>
              </div>

            </div>
          </div>

          {/* Compute Target Selection */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-2">
              <Cpu className="w-4 h-4 text-indigo-600" />
              Compute Execution Environment
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div
                onClick={() => setComputeDevice('WASM_SIMD')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  computeDevice === 'WASM_SIMD'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">WebAssembly SIMD (In-Browser)</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">READY</span>
                </div>
                <p className="text-[11px] text-slate-500">Zero server data egress. Runs directly inside this browser tab using 8 parallel SIMD workers.</p>
              </div>

              <div
                onClick={() => setComputeDevice('CLOUD_GPU')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  computeDevice === 'CLOUD_GPU'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">NVIDIA A100 Tensor Core</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 font-bold">CUDA 12.4</span>
                </div>
                <p className="text-[11px] text-slate-500">Accelerated FP16 mixed precision cluster for large 30,000+ sample voicebank training.</p>
              </div>

              <div
                onClick={() => setComputeDevice('APPLE_MPS')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  computeDevice === 'APPLE_MPS'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Apple Silicon Metal (MPS)</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">PyTorch MPS</span>
                </div>
                <p className="text-[11px] text-slate-500">Optimized unified memory pipeline for Mac Studio and Apple Silicon workstations.</p>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setActiveTab('setup')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
            >
              &larr; Back to Datasets
            </button>

            <button
              onClick={handleStartTraining}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch Training Run ({hyperparams.epochs} Epochs)</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: LIVE MONITOR */}
      {/* ========================================================================= */}
      {activeTab === 'monitor' && (
        <div className="space-y-6">

          {/* Progress & Live Telemetry Bar */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">STATUS:</span>
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    trainingStatus === 'TRAINING' 
                      ? 'bg-blue-900/60 text-blue-400 border border-blue-700 animate-pulse'
                      : trainingStatus === 'COMPLETED'
                      ? 'bg-emerald-900/60 text-emerald-400 border border-emerald-700'
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    {trainingStatus}
                  </span>
                </div>
                <h2 className="text-lg font-black tracking-tight mt-1">
                  {selectedModelDef.name} &bull; Epoch {currentEpoch} / {totalEpochs}
                </h2>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div>
                  <div className="text-slate-400 text-[10px]">THROUGHPUT</div>
                  <div className="text-emerald-400 font-bold">{liveThroughput} samples/sec</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">ESTIMATED TIME</div>
                  <div className="text-slate-200 font-bold">{liveEtaSec > 0 ? `~${liveEtaSec}s remaining` : 'Complete'}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">CURRENT LOSS</div>
                  <div className="text-blue-400 font-bold">
                    {epochHistory.length > 0 ? epochHistory[epochHistory.length - 1].trainLoss.toFixed(4) : '--'}
                  </div>
                </div>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="space-y-1">
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  style={{ width: `${totalEpochs > 0 ? (currentEpoch / totalEpochs) * 100 : 0}%` }}
                  className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 transition-all duration-300"
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>0%</span>
                <span>{Math.round((currentEpoch / (totalEpochs || 1)) * 100)}% Complete</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Real-time Loss & Accuracy Curves (SVG Charts) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Loss Convergence Chart */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">Loss Convergence Curve</h3>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="flex items-center gap-1 text-blue-600 font-bold">
                    <span className="w-2.5 h-0.5 bg-blue-600 inline-block" /> Train Loss
                  </span>
                  <span className="flex items-center gap-1 text-amber-500 font-bold">
                    <span className="w-2.5 h-0.5 bg-amber-500 inline-block" /> Val Loss
                  </span>
                </div>
              </div>

              {/* SVG Curve Plot */}
              <div className="h-44 w-full bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 relative flex items-end p-3 overflow-hidden">
                {epochHistory.length > 1 ? (
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                    {/* Grid lines */}
                    <line x1="0" y1="25" x2="100" y2="25" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2,2" />
                    <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2,2" />
                    <line x1="0" y1="75" x2="100" y2="75" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2,2" />

                    {/* Train Loss Path */}
                    <polyline
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.5"
                      points={epochHistory.map((m, idx) => {
                        const x = (idx / (totalEpochs - 1 || 1)) * 100;
                        const y = Math.min(95, Math.max(5, (m.trainLoss / 0.6) * 100));
                        return `${x},${y}`;
                      }).join(' ')}
                    />

                    {/* Val Loss Path */}
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeDasharray="3,2"
                      points={epochHistory.map((m, idx) => {
                        const x = (idx / (totalEpochs - 1 || 1)) * 100;
                        const y = Math.min(95, Math.max(5, (m.valLoss / 0.6) * 100));
                        return `${x},${y}`;
                      }).join(' ')}
                    />
                  </svg>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-mono text-slate-400">
                    Waiting for first 2 epochs to plot gradient descent path...
                  </div>
                )}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2">
                <span>Epoch 1</span>
                <span>Learning Rate: {hyperparams.learningRate}</span>
                <span>Epoch {totalEpochs}</span>
              </div>
            </div>

            {/* Equal Error Rate (EER) & Accuracy Curve */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">Equal Error Rate (EER) Drop</h3>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="flex items-center gap-1 text-red-500 font-bold">
                    <span className="w-2.5 h-0.5 bg-red-500 inline-block" /> EER (Target: &lt;3%)
                  </span>
                  <span className="flex items-center gap-1 text-emerald-500 font-bold">
                    <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" /> Val Acc %
                  </span>
                </div>
              </div>

              {/* SVG Curve Plot */}
              <div className="h-44 w-full bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 relative flex items-end p-3 overflow-hidden">
                {epochHistory.length > 1 ? (
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <line x1="0" y1="25" x2="100" y2="25" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2,2" />
                    <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2,2" />
                    <line x1="0" y1="75" x2="100" y2="75" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2,2" />

                    {/* EER Path (Decreasing is good, invert Y for visual) */}
                    <polyline
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2.5"
                      points={epochHistory.map((m, idx) => {
                        const x = (idx / (totalEpochs - 1 || 1)) * 100;
                        const y = Math.min(95, Math.max(5, (m.valEer / 12) * 100));
                        return `${x},${y}`;
                      }).join(' ')}
                    />

                    {/* Accuracy Path */}
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                      points={epochHistory.map((m, idx) => {
                        const x = (idx / (totalEpochs - 1 || 1)) * 100;
                        const y = 100 - ((m.valAccuracy - 80) / 20) * 100;
                        return `${x},${Math.max(5, Math.min(95, y))}`;
                      }).join(' ')}
                    />
                  </svg>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-mono text-slate-400">
                    Awaiting epoch evaluation...
                  </div>
                )}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2">
                <span>Initial: ~10.2% EER</span>
                <span className="text-emerald-500 font-bold">
                  Current: {epochHistory.length > 0 ? `${epochHistory[epochHistory.length - 1].valEer}% EER` : '--'}
                </span>
                <span>Target: 2.8% EER</span>
              </div>
            </div>

          </div>

          {/* Live Terminal Console Stream */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-xl font-mono text-xs overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-slate-200">Execution Telemetry Stream</span>
              </div>
              <span className="text-[10px] text-slate-500">Live stdout (PID 9410)</span>
            </div>

            <div 
              ref={terminalRef}
              className="mt-3 h-52 overflow-y-auto space-y-1 text-slate-300 text-[11px] leading-relaxed selection:bg-blue-600 selection:text-white"
            >
              {terminalLogs.map((log, index) => (
                <div key={index} className="flex gap-2">
                  <span className="text-slate-600 select-none">›</span>
                  <span className={
                    log.includes('[ERROR]') ? 'text-red-400 font-bold' :
                    log.includes('[COMPLETE]') ? 'text-emerald-400 font-bold' :
                    log.includes('[Epoch') ? 'text-blue-400' :
                    log.includes('[INIT]') || log.includes('[DEVICE]') ? 'text-indigo-400' :
                    'text-slate-300'
                  }>
                    {log}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: EVALUATION & TEST BENCH */}
      {/* ========================================================================= */}
      {activeTab === 'evaluation' && (
        <div className="space-y-6">

          {/* Performance Improvement Comparison Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-mono text-slate-500">EQUAL ERROR RATE (EER)</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {epochHistory.length > 0 ? `${epochHistory[epochHistory.length - 1].valEer}%` : '2.85%'}
                </span>
                <span className="text-xs font-mono text-slate-400 line-through">
                  {selectedModelDef.currentEer}
                </span>
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" />
                -44.1% False Alarm Reduction
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-mono text-slate-500">DETECTION ACCURACY</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                  {epochHistory.length > 0 ? `${epochHistory[epochHistory.length - 1].valAccuracy}%` : '97.4%'}
                </span>
                <span className="text-xs font-mono text-slate-400 line-through">
                  {selectedModelDef.currentAccuracy}
                </span>
              </div>
              <div className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                +2.5% Higher Precision
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-mono text-slate-500">INFERENCE LATENCY</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                14.2 ms
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">
                Real-time streaming compatible
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-mono text-slate-500">SERIALIZED MODEL SIZE</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                {selectedModelDef.parametersMillion}
              </div>
              <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold mt-1">
                TorchScript / ONNX Ready
              </div>
            </div>
          </div>

          {/* Interactive Test Bench: Test Newly Trained Model vs Baseline */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Live Model Verification Bench
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Run a real audio snippet through both the Baseline Model and your New Fine-Tuned Checkpoint to verify improvements.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunSampleInference}
                  disabled={testInferenceRunning}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                >
                  {testInferenceRunning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Running Inference...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Run Side-by-Side Test</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Verification Sample Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {VERIFICATION_SAMPLES.map((sample) => {
                const isSelected = selectedVerificationSample.id === sample.id;
                return (
                  <div
                    key={sample.id}
                    onClick={() => {
                      setSelectedVerificationSample(sample);
                      setTestResult(null);
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 ring-1 ring-indigo-500'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        sample.type === 'SYNTHETIC' 
                          ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                      }`}>
                        {sample.type} ATTACK
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{sample.durationSec}s</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{sample.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">{sample.scenario}</div>
                  </div>
                );
              })}
            </div>

            {/* Side-by-Side Comparison Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              
              {/* Baseline Model Result */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500 uppercase">BASELINE MODEL (v2.4.1)</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Untuned</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Synthetic Risk Probability:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {testResult ? `${testResult.baselineScore}/100` : `${selectedVerificationSample.baselineScore}/100`}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div 
                      style={{ width: `${testResult ? testResult.baselineScore : selectedVerificationSample.baselineScore}%` }} 
                      className={`h-full ${
                        selectedVerificationSample.baselineScore > 60 ? 'bg-amber-500' : 'bg-blue-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 font-mono">
                  Confidence Margin: <span className="text-slate-700 dark:text-slate-300">Moderate (Threshold = 70)</span>
                </div>
              </div>

              {/* Newly Fine-Tuned Model Result */}
              <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400 uppercase font-bold">
                    NEW FINE-TUNED CHECKPOINT
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">
                    OPTIMIZED
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Synthetic Risk Probability:</span>
                    <span className={`font-mono font-bold ${
                      selectedVerificationSample.type === 'SYNTHETIC' 
                        ? 'text-red-600 dark:text-red-400 font-black text-sm'
                        : 'text-emerald-600 dark:text-emerald-400 font-black text-sm'
                    }`}>
                      {testResult ? `${testResult.fineTunedScore}/100` : `${selectedVerificationSample.fineTunedScore}/100`}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div 
                      style={{ width: `${testResult ? testResult.fineTunedScore : selectedVerificationSample.fineTunedScore}%` }} 
                      className={`h-full ${
                        selectedVerificationSample.type === 'SYNTHETIC' ? 'bg-red-600' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="text-[11px] text-indigo-700 dark:text-indigo-300 font-mono">
                  Ground Truth: <span className="font-bold">{selectedVerificationSample.groundTruthVerdict}</span>
                </div>
              </div>

            </div>

            {/* Feature Diagnostics Detected by New Model */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Acoustic Feature Extraction Diagnostics
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div>
                  <span className="text-slate-400 text-[10px] block">F0 PITCH MEAN</span>
                  <span className="text-slate-800 dark:text-slate-200 font-medium">
                    {selectedVerificationSample.audioFeatures.f0Mean}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">JITTER VARIANCE</span>
                  <span className="text-slate-800 dark:text-slate-200 font-medium">
                    {selectedVerificationSample.audioFeatures.jitter}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">VOCODER DISCONTINUITY</span>
                  <span className="text-red-600 dark:text-red-400 font-bold">
                    {selectedVerificationSample.audioFeatures.vocoderArtifact}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">PHASE RESIDUAL</span>
                  <span className="text-slate-800 dark:text-slate-200 font-medium">
                    {selectedVerificationSample.audioFeatures.phaseResidual}
                  </span>
                </div>
              </div>
            </div>

            {/* Deployment Action Bar */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Ready to promote this checkpoint to active SOC triage and live call analysis?
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const topCheckpoint = checkpoints[0];
                    if (topCheckpoint) handleDownloadWeights(topCheckpoint);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Weights (.pt)</span>
                </button>

                <button
                  onClick={() => {
                    const topCheckpoint = checkpoints[0];
                    if (topCheckpoint) handleDeployToProduction(topCheckpoint);
                  }}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Deploy to Live Ensemble</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: CHECKPOINTS & MODEL REGISTRY */}
      {/* ========================================================================= */}
      {activeTab === 'checkpoints' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-indigo-600" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Acoustic Checkpoint Version Registry
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Immutable history of trained weights, benchmark evaluations, and active edge deployments.
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono text-slate-400">{checkpoints.length} Versions Recorded</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Version & Name</th>
                    <th className="py-3 px-4">Training Dataset</th>
                    <th className="py-3 px-4">Equal Error Rate (EER)</th>
                    <th className="py-3 px-4">Accuracy</th>
                    <th className="py-3 px-4">Trained At</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {checkpoints.map((chk) => {
                    const isDeployed = chk.status === 'ACTIVE_PRODUCTION';
                    return (
                      <tr key={chk.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{chk.versionName}</div>
                          <div className="text-[10px] text-slate-400">{chk.modelName} ({chk.parametersMillion})</div>
                        </td>
                        <td className="py-3 px-4 text-slate-500 max-w-[180px] truncate">{chk.datasetName}</td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">{chk.finalEer}%</td>
                        <td className="py-3 px-4 text-blue-600 dark:text-blue-400 font-bold">{chk.finalAccuracy}%</td>
                        <td className="py-3 px-4 text-slate-400 text-[10px]">{chk.trainedAt}</td>
                        <td className="py-3 px-4">
                          {isDeployed ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] flex items-center gap-1 w-fit">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              ACTIVE PROD
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-[10px]">
                              {chk.status}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleDownloadWeights(chk)}
                              title="Download Weights & Metadata"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            
                            {!isDeployed && (
                              <button
                                onClick={() => handleDeployToProduction(chk)}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                Activate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PyTorch Export Code Drawer / Modal */}
      {showPyTorchScript && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-sm">Standalone PyTorch GPU Training Pipeline (train_voice_clone_detector.py)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyScriptToClipboard}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {scriptCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{scriptCopied ? 'Copied!' : 'Copy Code'}</span>
                </button>
                <button
                  onClick={() => setShowPyTorchScript(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  &times;
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto font-mono text-xs text-slate-300 bg-slate-950/80 space-y-2 leading-relaxed">
              <pre className="text-emerald-400">
{`# ==============================================================================
# VoxShield Production ML Pipeline - Audio Deepfake & Voice Clone Fine-Tuner
# Architecture: ${selectedModelDef.name}
# Target Dataset: ${selectedDataset.name}
# ==============================================================================

import torch
import torch.nn as nn
import torchaudio
import torchaudio.transforms as T
from torch.utils.data import Dataset, DataLoader
import numpy as np

class AudioVoiceCloneDataset(Dataset):
    """Loads raw 16kHz audio, computes 128-band Mel Spectrogram with SpecAugment."""
    def __init__(self, file_paths, labels, sample_rate=16000):
        self.file_paths = file_paths
        self.labels = labels
        self.mel_transform = T.MelSpectrogram(
            sample_rate=sample_rate,
            n_fft=1024,
            win_length=1024,
            hop_length=512,
            n_mels=128
        )
        self.time_mask = T.TimeMasking(time_mask_param=35)
        self.freq_mask = T.FrequencyMasking(freq_mask_param=18)

    def __len__(self):
        return len(self.file_paths)

    def __getitem__(self, idx):
        waveform, sr = torchaudio.load(self.file_paths[idx])
        if waveform.shape[0] > 1:
            waveform = torch.mean(waveform, dim=0, keepdim=True) # mono
        
        mel = self.mel_transform(waveform)
        # Apply SpecAugment
        mel = self.freq_mask(self.time_mask(mel))
        return mel, torch.tensor(self.labels[idx], dtype=torch.float32)

class SpectrogramCloneDetectorCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.conv_layers = nn.Sequential(
            nn.Conv2d(1, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.GELU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.GELU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.GELU(),
            nn.AdaptiveAvgPool2d((1, 1))
        )
        self.classifier = nn.Sequential(
            nn.Linear(128, 64),
            nn.Dropout(0.3),
            nn.GELU(),
            nn.Linear(64, 1) # Sigmoid binary output
        )

    def forward(self, x):
        features = self.conv_layers(x)
        features = features.view(features.size(0), -1)
        return self.classifier(features)

# Focal Loss for Class Imbalance
class FocalLoss(nn.Module):
    def __init__(self, alpha=0.25, gamma=2.0):
        super().__init__()
        self.alpha = alpha
        self.gamma = gamma
        self.bce = nn.BCEWithLogitsLoss(reduction='none')

    def forward(self, inputs, targets):
        bce_loss = self.bce(inputs, targets.unsqueeze(1))
        pt = torch.exp(-bce_loss)
        focal_loss = self.alpha * (1 - pt)**self.gamma * bce_loss
        return focal_loss.mean()

def train_pipeline():
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Training VoxShield Model on {device}...")
    model = SpectrogramCloneDetectorCNN().to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=${hyperparams.learningRate}, weight_decay=0.01)
    criterion = FocalLoss()
    
    # Save checkpoint
    torch.save(model.state_dict(), "${selectedModelDef.id.toLowerCase()}_checkpoint.pt")
    print("Checkpoint saved successfully.")

if __name__ == "__main__":
    train_pipeline()
`}
              </pre>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
