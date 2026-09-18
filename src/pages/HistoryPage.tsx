import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  Filter, 
  Clock, 
  ChevronRight, 
  ShieldAlert, 
  CheckCircle2, 
  FileText, 
  Calendar,
  PhoneCall,
  Volume2
} from 'lucide-react';
import { caseRegistry } from '../utils/caseRegistry';

interface HistoryPageProps {
  onNavigateToCase: (caseId: string) => void;
  onOpenReportModal: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ 
  onNavigateToCase,
  onOpenReportModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'SAFE'>('ALL');
  const [registeredCases, setRegisteredCases] = useState(() => caseRegistry.getAllCases());

  useEffect(() => {
    const unsub = caseRegistry.subscribeToCases(() => {
      setRegisteredCases(caseRegistry.getAllCases());
    });
    return () => unsub();
  }, []);

  const historyItems = [
    // Include newly registered / analyzed cases dynamically at the top
    ...registeredCases.map(c => ({
      caseId: c.id,
      date: c.timestamp.split(' - ')[0] || 'Today',
      duration: c.duration.split(' ')[0],
      caller: c.claimedIdentity,
      account: c.targetAccount,
      riskScore: c.overallRiskScore,
      riskLevel: c.riskLevel === 'SAFE' || c.overallRiskScore < 50 ? 'SAFE' as const : c.overallRiskScore >= 80 ? 'CRITICAL' as const : 'HIGH' as const,
      indicator: c.whyFlagged[0]?.split(':')[0] || 'Forensic Multi-Model Evaluation',
      language: c.language,
      status: c.status
    })),
    {
      caseId: 'VX-2026-00938',
      date: 'Yesterday, 17:50 PM',
      duration: '02:10',
      caller: 'Ananya Roy (International Wire)',
      account: 'Commercial Account #7741',
      riskScore: 24,
      riskLevel: 'SAFE' as const,
      indicator: 'Authentic Vocal Formants Match',
      language: 'Bengali / English',
      status: 'Verified Caller'
    },
    {
      caseId: 'VX-2026-00937',
      date: 'Yesterday, 16:15 PM',
      duration: '00:45',
      caller: 'Regional Branch Director',
      account: 'Vault Authorization Code',
      riskScore: 79,
      riskLevel: 'HIGH' as const,
      indicator: 'Speaker Inconsistency & Audio Splice',
      language: 'Marathi / English',
      status: 'Escalated to Supervisor'
    },
    {
      caseId: 'VX-2026-00936',
      date: 'Yesterday, 14:20 PM',
      duration: '01:05',
      caller: 'Customer Support Transfer',
      account: 'Credit Card Limit Increase',
      riskScore: 32,
      riskLevel: 'SAFE' as const,
      indicator: 'Standard Cellular Compression',
      language: 'Kannada / English',
      status: 'Verified Caller'
    }
  ];

  // Remove duplicates by caseId
  const uniqueHistoryItems = historyItems.filter((item, index, self) =>
    index === self.findIndex(t => t.caseId === item.caseId)
  );

  const filtered = uniqueHistoryItems.filter(item => {
    const matchesSearch = 
      item.caseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.caller.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.account.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRisk = 
      filterRisk === 'ALL' ||
      (filterRisk === 'CRITICAL' && item.riskLevel === 'CRITICAL') ||
      (filterRisk === 'HIGH' && item.riskLevel === 'HIGH') ||
      (filterRisk === 'SAFE' && item.riskLevel === 'SAFE');

    return matchesSearch && matchesRisk;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} 
      className="space-y-6 text-slate-100 animate-in fade-in duration-700 slide-in-from-bottom-2"
    >
      
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            AUDIT LOGS & CASE RECORDS
          </span>
          <h1 className="text-2xl font-black tracking-tight mt-1">Detection History</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable evidentiary audit trail for compliance, forensic review, and regulatory reporting.
          </p>
        </div>

        <button
          onClick={onOpenReportModal}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <FileText className="w-3.5 h-3.5 text-blue-400" />
          <span>Export Compliance Audit</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Case ID, caller, or account..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {(['ALL', 'CRITICAL', 'HIGH', 'SAFE'] as const).map(risk => (
            <button
              key={risk}
              onClick={() => setFilterRisk(risk)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filterRisk === risk
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {risk}
            </button>
          ))}
        </div>
      </div>

      {/* Case Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Case ID</th>
                <th className="py-3.5 px-4">Timestamp & Duration</th>
                <th className="py-3.5 px-4">Claimed Identity</th>
                <th className="py-3.5 px-4">Risk Evaluation</th>
                <th className="py-3.5 px-4">Primary Anomaly Indicator</th>
                <th className="py-3.5 px-4">Resolution Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filtered.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    {item.caseId}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{item.date}</div>
                    <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.duration}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{item.caller}</div>
                    <div className="text-[11px] text-slate-400">{item.account}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-xs ${
                      item.riskScore >= 80 ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-300 dark:border-red-800' :
                      item.riskScore >= 60 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-300 dark:border-amber-800' :
                      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                    }`}>
                      {item.riskScore} / 100 ({item.riskLevel})
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-medium max-w-xs truncate">
                    {item.indicator}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onNavigateToCase(item.caseId)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>Review Dossier</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </motion.div>
  );
};
