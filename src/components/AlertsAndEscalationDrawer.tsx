import React from 'react';
import { 
  X, 
  Bell, 
  AlertTriangle, 
  Check, 
  Send, 
  Smartphone, 
  Mail, 
  Webhook, 
  ShieldAlert, 
  CheckCheck
} from 'lucide-react';
import { AlertNotification } from '../types';

interface AlertsAndEscalationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: AlertNotification[];
  onAcknowledgeAlert: (id: string) => void;
  onAcknowledgeAll: () => void;
}

export const AlertsAndEscalationDrawer: React.FC<AlertsAndEscalationDrawerProps> = ({
  isOpen,
  onClose,
  alerts,
  onAcknowledgeAlert,
  onAcknowledgeAll
}) => {
  if (!isOpen) return null;

  const unreadCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl">
        
        {/* Drawer Header */}
        <div className="p-3 sm:p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            <h3 className="font-mono-code font-bold text-xs sm:text-sm text-slate-900 uppercase tracking-wide">
              MULTI-CHANNEL ALERT LOG
            </h3>
            {unreadCount > 0 && (
              <span className="bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {unreadCount > 0 && (
              <button
                onClick={onAcknowledgeAll}
                className="min-h-[36px] px-2 text-[10px] font-mono text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold rounded-lg hover:bg-blue-50 active:scale-95 whitespace-nowrap"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Ack All
              </button>
            )}
            <button
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Multi-channel dispatch indicators */}
        <div className="p-2.5 bg-slate-50/70 border-b border-slate-200 grid grid-cols-3 gap-1.5 text-center text-[9px] font-mono-code">
          <div className="bg-white p-1.5 rounded border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-center gap-1 text-blue-700 mb-0.5 font-bold">
              <Smartphone className="w-2.5 h-2.5 text-blue-600" />
              <span>SMS / PUSH</span>
            </div>
            <span className="text-slate-500 text-[8px] sm:text-[9px]">4 RECIPIENTS</span>
          </div>

          <div className="bg-white p-1.5 rounded border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-center gap-1 text-slate-800 mb-0.5 font-bold">
              <Webhook className="w-2.5 h-2.5 text-slate-700" />
              <span>SECOPS API</span>
            </div>
            <span className="text-slate-500 text-[8px] sm:text-[9px]">P1 HOOK ACTIVE</span>
          </div>

          <div className="bg-white p-1.5 rounded border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-center gap-1 text-blue-700 mb-0.5 font-bold">
              <Mail className="w-2.5 h-2.5 text-blue-600" />
              <span>EMAIL DIGEST</span>
            </div>
            <span className="text-slate-500 text-[8px] sm:text-[9px]">FRAUD DESK</span>
          </div>
        </div>

        {/* Alerts List */}
        <div className="p-3 sm:p-4 space-y-2.5 flex-1 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-mono-code text-xs">
              NO ACTIVE ALERTS
            </div>
          ) : (
            alerts.map((alert) => {
              const isCritical = alert.level === 'CRITICAL' || alert.level === 'HIGH';
              return (
                <div
                  key={alert.id}
                  className={`p-2.5 sm:p-3 rounded-lg border transition-all space-y-1.5 ${
                    alert.acknowledged
                      ? 'bg-slate-50 border-slate-200 opacity-60'
                      : isCritical
                        ? 'bg-rose-50/70 border-rose-300 shadow-2xs'
                        : 'bg-amber-50/70 border-amber-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono-code">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold tracking-tight ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {alert.level}
                      </span>
                      <span className="text-slate-500 text-[10px]">{alert.timestamp}</span>
                    </div>

                    {!alert.acknowledged && (
                      <button
                        onClick={() => onAcknowledgeAlert(alert.id)}
                        className="text-[10px] text-slate-700 hover:text-slate-900 flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-300 shadow-2xs transition-colors font-semibold"
                      >
                        <Check className="w-3 h-3" />
                        Ack
                      </button>
                    )}
                  </div>

                  <div className="font-semibold text-xs text-slate-900">
                    {alert.title}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {alert.description}
                  </p>

                  <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono-code text-slate-500">
                    <span>DISPATCH: {alert.channel}</span>
                    <span>TYPE: {alert.type}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-mono-code text-slate-600">
          <span>REAL-TIME FRAUD TELEMETRY</span>
          <button
            onClick={onClose}
            className="btn-workbench py-1 px-3 text-xs bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 shadow-2xs rounded"
          >
            DISMISS
          </button>
        </div>

      </div>
    </div>
  );
};
