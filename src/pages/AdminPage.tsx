import React from 'react';
import { 
  ShieldCheck, 
  Server, 
  Cpu, 
  HardDrive, 
  Activity, 
  Users, 
  UserCheck, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Terminal
} from 'lucide-react';

interface AdminPageProps {
  onNavigateToTraining?: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigateToTraining }) => {
  const nodes = [
    { name: 'vox-infer-edge-01 (Mumbai)', status: 'OPERATIONAL', cpu: '24%', mem: '3.8 GB / 16 GB', latency: '14.2 ms' },
    { name: 'vox-infer-edge-02 (Singapore)', status: 'OPERATIONAL', cpu: '31%', mem: '4.1 GB / 16 GB', latency: '18.1 ms' },
    { name: 'vox-infer-edge-03 (Frankfurt)', status: 'OPERATIONAL', cpu: '19%', mem: '3.4 GB / 16 GB', latency: '22.0 ms' }
  ];

  const models = [
    { name: 'Spectrogram CNN v2.4', type: 'PyTorch TorchScript', version: '2.4.1', status: 'HEALTHY', eer: '5.1%' },
    { name: 'Wav2Vec2 Deep Speech', type: 'HuggingFace Transformers', version: '1.9.0', status: 'HEALTHY', eer: '3.8%' },
    { name: 'Prosody & Pitch Estimator', type: 'Librosa / Scipy C-Engine', version: '3.1.2', status: 'HEALTHY', eer: '7.2%' },
    { name: 'Speaker Baseline Embedding', type: 'ResNet-34 ECAPA-TDNN', version: '2.0.4', status: 'HEALTHY', eer: '6.0%' },
    { name: 'Context Trigger NLP', type: 'FastText / Regex Rulebase', version: '4.0.0', status: 'HEALTHY', eer: 'N/A' }
  ];

  const auditLogs = [
    { id: 'LOG-8812', user: 'analyst@voxshield.io', action: 'Investigated Case VX-2026-00941', time: '10 mins ago', outcome: 'Step-Up MFA Initiated' },
    { id: 'LOG-8811', user: 'system_daemon', action: 'Sliding window buffer cycle #99142', time: '14 mins ago', outcome: 'Success (RAM Freed)' },
    { id: 'LOG-8810', user: 'admin@voxshield.io', action: 'Recalibrated CNN Weight to 30%', time: '1 hour ago', outcome: 'Config Synced' },
    { id: 'LOG-8809', user: 'analyst@voxshield.io', action: 'Generated Forensic Report #RPT-2026-0941', time: '2 hours ago', outcome: 'PDF Signed' }
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            SECURITY OPERATIONS CENTER ADMIN
          </span>
          <h1 className="text-2xl font-black tracking-tight mt-1">Infrastructure & Model Health</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Distributed inference cluster health, model runtime registry, and immutable tamper logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Cluster Status: Optimal (3/3 Nodes)
          </span>
        </div>
      </div>

      {/* Inference Nodes Status */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Real-Time Inference Edge Nodes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {nodes.map((node, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{node.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">
                  {node.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 space-y-1 font-mono pt-1">
                <div>CPU Load: <span className="text-slate-800 dark:text-slate-200">{node.cpu}</span></div>
                <div>Memory: <span className="text-slate-800 dark:text-slate-200">{node.mem}</span></div>
                <div>Inference Latency: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{node.latency}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Models Status Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Active Neural Detection Models in Ensemble
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">All 5 production models synchronized across edge clusters</p>
            </div>
          </div>
          {onNavigateToTraining && (
            <button
              onClick={onNavigateToTraining}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer w-fit"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Train & Fine-Tune Models</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Model Name</th>
                <th className="py-3 px-4">Framework / Architecture</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Equal Error Rate (EER)</th>
                <th className="py-3 px-4 text-right">Health Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {models.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{m.name}</td>
                  <td className="py-3 px-4 text-slate-500">{m.type}</td>
                  <td className="py-3 px-4 text-slate-400">{m.version}</td>
                  <td className="py-3 px-4 text-blue-600 dark:text-blue-400 font-bold">{m.eer}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[10px]">
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SOC Audit Logs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-slate-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              SOC Operator Immutable Audit Log
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">Cryptographically Chained</span>
        </div>

        <div className="space-y-2.5">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono gap-2">
              <div className="flex items-center gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">{log.id}</span>
                <span className="text-slate-500">{log.user}:</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium">{log.action}</span>
              </div>
              <div className="flex items-center gap-4 text-slate-400 text-[11px]">
                <span>{log.outcome}</span>
                <span>{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
