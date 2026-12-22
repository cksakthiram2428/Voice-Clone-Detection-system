import React, { useState } from 'react';
import { 
  X, 
  History, 
  Download, 
  ShieldCheck, 
  Search, 
  FileText, 
  Check, 
  Lock,
  ExternalLink
} from 'lucide-react';
import { AuditLogEntry } from '../types';
import { ModalDialog } from './ModalDialog';
import { useToast } from './ToastContext';

interface AuditLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: AuditLogEntry[];
}

export const AuditLogsModal: React.FC<AuditLogsModalProps> = ({
  isOpen,
  onClose,
  logs
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { showToast } = useToast();

  const filteredLogs = logs.filter(l => 
    l.analyst.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.targetCallId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.outcome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `voice_guard_audit_trail_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast({ type: 'success', title: 'Audit trail exported', message: `${logs.length} records saved as JSON.` });
  };

  const handleCopyHash = (hash: string, id: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedId(id);
    showToast({ type: 'info', title: 'SHA-256 hash copied', message: hash.slice(0, 22) + '…' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <ModalDialog isOpen={isOpen} onClose={onClose} titleId="audit-logs-modal-title" maxWidthClass="max-w-4xl">
      <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden font-sans flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 id="audit-logs-modal-title" className="font-mono font-bold text-sm text-slate-900 uppercase tracking-wide flex items-center gap-2">
                FORENSIC AUDIT TRAIL
                <span className="text-[9px] bg-blue-50 border border-blue-300 text-blue-800 px-1.5 py-0.2 rounded font-bold tracking-tight">
                  IMMUTABLE
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 font-mono">
                Tamper-evident verification records for banking regulators and security operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={handleExportJSON}
              className="min-h-[44px] px-3.5 text-xs flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-300 text-slate-700 font-mono font-bold shadow-2xs transition-colors active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>EXPORT JSON</span>
            </button>
            <button
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Compliance info & Search bar */}
        <div className="p-3 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 text-xs shrink-0">
          <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-3 py-2 flex-1 shadow-2xs">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by analyst, action, call ID, or hash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-slate-900 text-xs font-mono focus:outline-hidden w-full placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 justify-between sm:justify-end">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
              ZERO-RETENTION VAULT
            </span>
            <span className="text-slate-300">|</span>
            <span>GDPR ART. 22</span>
          </div>
        </div>

        {/* Table list */}
        <div className="flex-1 overflow-y-auto overflow-x-auto p-3 sm:p-4">
          <table className="w-full text-left font-mono-code text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px]">
                <th className="pb-2 font-semibold">TIMESTAMP</th>
                <th className="pb-2 font-semibold">ANALYST</th>
                <th className="pb-2 font-semibold">ACTION</th>
                <th className="pb-2 font-semibold">CALL ID</th>
                <th className="pb-2 font-semibold">RISK SNAPSHOT</th>
                <th className="pb-2 font-semibold">OUTCOME</th>
                <th className="pb-2 font-semibold text-right">HASH INTEGRITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 text-slate-500 text-[11px] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-2.5 text-slate-900 font-semibold">
                    {log.analyst}
                    <div className="text-[10px] text-slate-500 font-normal">{log.role}</div>
                  </td>
                  <td className="py-2.5 text-slate-700">
                    {log.action}
                  </td>
                  <td className="py-2.5 text-blue-600 font-semibold">
                    {log.targetCallId}
                  </td>
                  <td className="py-2.5">
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold tracking-tight ${
                      log.riskSnapshot >= 70 
                        ? 'bg-rose-100 text-rose-800 border border-rose-300' 
                        : log.riskSnapshot >= 35 
                          ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                          : 'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}>
                      {log.riskSnapshot}/100
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-700 text-[11px]">
                    {log.outcome}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => handleCopyHash(log.complianceHash, log.id)}
                      className="text-[9px] text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded border border-slate-200 font-mono-code inline-flex items-center gap-1 transition-colors tracking-tight"
                      title="Click to copy full SHA-256 hash"
                    >
                      {copiedId === log.id ? (
                        <>
                          <Check className="w-3 h-3 text-blue-600" />
                          <span className="text-blue-700 font-bold">COPIED</span>
                        </>
                      ) : (
                        <span>{log.complianceHash.slice(0, 14)}...</span>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-mono-code text-slate-600">
          <span>SHOWING {filteredLogs.length} OF {logs.length} AUDIT RECORDS</span>
          <button
            onClick={onClose}
            className="py-1 px-4 text-xs bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded font-mono-code font-medium shadow-2xs transition-colors"
          >
            DONE
          </button>
        </div>

      </div>
    </ModalDialog>
  );
};
