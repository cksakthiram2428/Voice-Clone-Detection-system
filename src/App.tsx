import React, { useState, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Lock } from 'lucide-react';
import { 
  CallScenario, 
  AlertNotification, 
  AuditLogEntry, 
  MultiChannelConfig,
  DispatchReceipt
} from './types';
import { SCENARIOS } from './data/scenarios';
import { SidebarNav } from './components/SidebarNav';
import { TopHeader } from './components/TopHeader';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { LiveAnalysisPage } from './pages/LiveAnalysisPage';
import { UploadAnalysisPage } from './pages/UploadAnalysisPage';
import { HistoryPage } from './pages/HistoryPage';
import { CaseDetailsPage } from './pages/CaseDetailsPage';
import { ForensicReportPage } from './pages/ForensicReportPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';
import { ModelTrainingPage } from './pages/ModelTrainingPage';
import { CopilotPage } from './pages/CopilotPage';
import { LandingPage } from './pages/LandingPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { CopilotFloatingWidget } from './components/CopilotFloatingWidget';
import { StepUpVerificationModal } from './components/StepUpVerificationModal';
import { AlertsAndEscalationDrawer } from './components/AlertsAndEscalationDrawer';
import { MultiChannelAlertModal } from './components/MultiChannelAlertModal';
import { AuditLogsModal } from './components/AuditLogsModal';
import { ForensicReportModal } from './components/ForensicReportModal';
import { ToastProvider, useToast } from './components/ToastContext';
import { LiquidGlassDefs } from './components/LiquidGlassDefs';
import { trackEvent } from './utils/analytics';

import { caseRegistry } from './utils/caseRegistry';

export type AppPage = 
  | 'landing'
  | 'dashboard' 
  | 'live-analysis' 
  | 'upload-analysis' 
  | 'copilot'
  | 'training'
  | 'history' 
  | 'case' 
  | 'forensic-report' 
  | 'settings' 
  | 'admin'
  | 'privacy'
  | 'terms'
  | '404'
  | 'login';

const PATH_TO_PAGE: Record<string, AppPage> = {
  '/': 'landing',
  '/dashboard': 'dashboard',
  '/live-analysis': 'live-analysis',
  '/upload-analysis': 'upload-analysis',
  '/copilot': 'copilot',
  '/training': 'training',
  '/history': 'history',
  '/forensic-report': 'forensic-report',
  '/settings': 'settings',
  '/admin': 'admin',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/login': 'login'
};

function resolveInitialPage(): AppPage {
  if (typeof window === 'undefined') return 'landing';
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_PAGE[normalized] || '404';
}

function AppContent() {
  const { showToast } = useToast();

  // Routing & Navigation State
  const [currentPage, setCurrentPage] = useState<AppPage>(resolveInitialPage);
  const [currentCaseId, setCurrentCaseId] = useState<string>('VX-2026-00941');
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState<boolean>(false);

  useEffect(() => {
    trackEvent('page_view', { page: currentPage });
  }, [currentPage]);

  // User Auth State (Initialized with demo user)
  const [user, setUser] = useState<{ email: string; role: string; name: string } | null>({
    email: 'analyst@voxshield.io',
    role: 'ANALYST',
    name: 'Senior SOC Fraud Analyst'
  });

  // Modals & Drawers
  const [isStepUpOpen, setIsStepUpOpen] = useState<boolean>(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);
  const [isMultiChannelModalOpen, setIsMultiChannelModalOpen] = useState<boolean>(false);
  const [isAuditLogsOpen, setIsAuditLogsOpen] = useState<boolean>(false);
  const [isForensicReportOpen, setIsForensicReportOpen] = useState<boolean>(false);

  // Scenarios & Audio Engine State
  const [selectedScenario, setSelectedScenario] = useState<CallScenario>(SCENARIOS[0]);
  const [dynamicRiskScore, setDynamicRiskScore] = useState<number>(selectedScenario.initialRiskScore);

  // Alerts List
  const [alerts, setAlerts] = useState<AlertNotification[]>([
    {
      id: 'alt-1',
      timestamp: '00:14:02',
      level: 'CRITICAL',
      type: 'VOCODER_GLITCH',
      title: 'Diffusion Vocoder Phase Discontinuity Detected',
      description: 'Acoustic phase jitter in 3.8-4.2 kHz band indicates real-time neural voice conversion model.',
      channel: 'ALL',
      acknowledged: false
    },
    {
      id: 'alt-2',
      timestamp: '00:27:18',
      level: 'HIGH',
      type: 'PITCH_FLATTENING',
      title: 'Robotic Machine Flatness: Zero Micro-Tremor',
      description: 'Physiological laryngeal tremor in 8-12Hz band is completely absent (0.8Hz machine flat).',
      channel: 'UI',
      acknowledged: false
    },
    {
      id: 'alt-3',
      timestamp: '00:03:40',
      level: 'MEDIUM',
      type: 'ENROLLED_MISMATCH',
      title: 'Biometric Formant Resonance Drift',
      description: 'Formant F2 deviates by +120Hz from enrolled baseline profile record #VP-EXEC-001.',
      channel: 'SECOPS_WEBHOOK',
      acknowledged: true
    }
  ]);

  // Forensic Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'log-101',
      timestamp: '2026-09-01 03:26:12 UTC',
      analyst: 'Marcus Vance (ID #4892)',
      role: 'Senior Fraud Analyst',
      action: 'Voice Intercept Initiated',
      targetCallId: 'CALL-2026-8894',
      riskSnapshot: 94,
      outcome: 'Flagged for Diffusion Vocoder Glitch',
      complianceHash: 'SHA256:e8f391a27b9c0d48123ef8902c34a1'
    },
    {
      id: 'log-100',
      timestamp: '2026-09-01 03:14:50 UTC',
      analyst: 'Sarah Lin (ID #3104)',
      role: 'Banking Operations Lead',
      action: 'Wire Release Verification',
      targetCallId: 'CALL-2026-8895',
      riskSnapshot: 12,
      outcome: 'Biometric Match Approved (0.97 Cosine)',
      complianceHash: 'SHA256:9a4bc7102df4567e98a123bc45def6'
    }
  ]);

  // Multi-Channel Dispatch Delivery Receipts
  const [dispatchReceipts, setDispatchReceipts] = useState<DispatchReceipt[]>([
    {
      id: 'rec-001',
      timestamp: '2026-09-10 09:41:12',
      channel: 'UI_BANNER',
      recipient: 'Analyst Console #01',
      status: 'DELIVERED',
      latencyMs: 4,
      triggerScore: 91,
      summary: 'In-App Critical Threat banner displayed for Case #VX-2026-00941'
    },
    {
      id: 'rec-002',
      timestamp: '2026-09-10 09:41:13',
      channel: 'SMS',
      recipient: '+1 (555) 234-8901',
      status: 'DELIVERED',
      latencyMs: 142,
      triggerScore: 91,
      summary: 'Carrier ACK received (GSM 160 chars) - Wire hold directive sent'
    }
  ]);

  // Multi-Channel Alert Configuration
  const [multiChannelConfig, setMultiChannelConfig] = useState<MultiChannelConfig>({
    smsRecipientNumber: '+1 (555) 234-8901',
    emailRecipientAddress: 'fraud-desk@enterprise-bank.com',
    webhookUrl: 'https://secops.bank.internal/v1/voice-clone-alert',
    soundAlertEnabled: true,
    autoEscalateOnCritical: true,
    thresholds: {
      uiBanner: 40,
      smsAlert: 70,
      emailDigest: 80,
      secopsWebhook: 90
    }
  });

  const unreadAlertsCount = alerts.filter(a => !a.acknowledged).length;

  const handleAcknowledgeAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    showToast({
      type: 'info',
      title: 'Alert acknowledged',
      message: 'Incident alert moved to reviewed state.'
    });
  };

  const handleAcknowledgeAll = () => {
    setAlerts(prev => prev.map(a => ({ ...a, acknowledged: true })));
    showToast({
      type: 'success',
      title: 'All alerts cleared',
      message: 'Every open escalation notification has been acknowledged.'
    });
  };

  const handleVerificationComplete = (success: boolean) => {
    setIsStepUpOpen(false);
    showToast({
      type: success ? 'success' : 'warning',
      title: success ? 'Step-up verification passed' : 'Verification inconclusive',
      message: success
        ? 'Caller cleared the secondary identity challenge.'
        : 'Escalate call for manual callback verification.'
    });
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('login');
    showToast({
      type: 'info',
      title: 'Signed out',
      message: 'Your analyst session has ended safely.'
    });
  };

  const handleNavigate = (page: string, caseId?: string) => {
    if (caseId) {
      setCurrentCaseId(caseId);
      const reg = caseRegistry.getCase(caseId);
      setDynamicRiskScore(reg.overallRiskScore);
      const matchedScenario = SCENARIOS.find(s => s.id === caseId);
      if (matchedScenario) {
        setSelectedScenario(matchedScenario);
      } else {
        setSelectedScenario({
          id: reg.id,
          title: reg.claimedIdentity,
          scenarioType: reg.riskLevel === 'CRITICAL' ? 'CEO_FRAUD_CLONE' : 'LEGITIMATE_CUSTOMER',
          callerName: reg.claimedIdentity,
          claimedIdentity: reg.claimedIdentity,
          targetAccount: reg.targetAccount,
          transactionAmount: reg.transferredAmount || 'N/A',
          language: reg.language,
          accent: 'Standard',
          sampleRateKhz: 48,
          initialRiskScore: reg.overallRiskScore,
          riskLevel: reg.riskLevel === 'SAFE' ? 'LOW' : reg.riskLevel,
          summary: reg.whyFlagged.join('; '),
          keyDetectionTells: reg.whyFlagged,
          metrics: {
            overallAuthenticityScore: Math.max(1, 100 - reg.overallRiskScore),
            cloneRiskScore: reg.overallRiskScore,
            vocoderArtifactScore: reg.overallRiskScore,
            phaseDiscontinuity: reg.overallRiskScore,
            spectralCentroidHz: 2420,
            harmonicToNoiseRatioDb: 22.4,
            pitchContourVariance: 3.2,
            microTremorHz: 0.8,
            jitterPercent: 0.12,
            shimmerPercent: 0.45,
            glottalPulseRegularity: 95.0,
            naturalBreathRatePerMin: 0,
            speechPaceWpm: 150,
            formantMatchF1: 500,
            formantMatchF2: 1700,
            formantMatchF3: 2800,
            enrolledDistanceCosine: 0.6
          },
          enrolledProfile: SCENARIOS[0].enrolledProfile,
          transcripts: []
        });
      }
    }
    setCurrentPage(page as AppPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If user is on 3D animated landing page (logged in or guest)
  if (currentPage === 'landing') {
    return (
      <>
        <LandingPage
          onNavigateToLive={() => handleNavigate('live-analysis')}
          onNavigateToUpload={() => handleNavigate('upload-analysis')}
          onNavigateToDashboard={() => handleNavigate('dashboard')}
          onNavigateToLogin={() => handleNavigate('login')}
          onNavigateToPrivacy={() => handleNavigate('privacy')}
          onNavigateToTerms={() => handleNavigate('terms')}
          user={user}
          onLogout={handleLogout}
        />
        <CookieConsentBanner />
      </>
    );
  }

  // If user is logged out or visits /login
  if (currentPage === 'login' || (!user && currentPage !== 'privacy' && currentPage !== 'terms' && currentPage !== '404')) {
    return (
      <>
        <LoginPage 
          onLoginSuccess={(userData) => {
            setUser(userData);
            setCurrentPage('dashboard');
            showToast({
              type: 'success',
              title: 'Session authenticated',
              message: `Welcome back, ${userData.name}.`
            });
          }}
          onNavigatePrivacy={() => setCurrentPage('privacy')}
          onNavigateTerms={() => setCurrentPage('terms')}
          onNavigateLanding={() => setCurrentPage('landing')}
        />
        <CookieConsentBanner />
      </>
    );
  }

  return (
    <div className="dark min-h-screen bg-[#071110] text-slate-100 flex flex-col font-sans selection:bg-[#0B7A6B] selection:text-white">
      
      {/* Sidebar Navigation */}
      <SidebarNav
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenAlerts={() => setIsAlertsOpen(true)}
        unreadAlertsCount={unreadAlertsCount}
        user={user}
        onLogout={handleLogout}
        isOpen={isSidebarOpenMobile}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
      />

      {/* Main Content Area (offset by 64 Tailwind units for desktop sidebar) */}
      <div className="lg:pl-64 flex flex-col min-h-screen w-full min-w-0">
        
        {/* Top Header */}
        <TopHeader
          onToggleSidebar={() => setIsSidebarOpenMobile(!isSidebarOpenMobile)}
          unreadAlertsCount={unreadAlertsCount}
          onOpenAlerts={() => setIsAlertsOpen(true)}
          onOpenReportModal={() => setIsForensicReportOpen(true)}
          onNavigateToCopilot={() => handleNavigate('copilot')}
          onNavigateToLanding={() => handleNavigate('landing')}
          onLogout={handleLogout}
          user={user}
          currentPage={currentPage}
        />

        {/* Page Content View Router */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
              <motion.div
                key={`${currentPage}-${currentPage === 'case' ? currentCaseId : 'view'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
              {currentPage === 'dashboard' && (
                <DashboardPage 
                  onNavigate={handleNavigate}
                  onLogout={handleLogout}
                  user={user}
                />
              )}

              {currentPage === 'live-analysis' && (
                <LiveAnalysisPage
                  onOpenReportModal={() => setIsForensicReportOpen(true)}
                  onNavigateToCase={(id) => handleNavigate('case', id)}
                />
              )}

              {currentPage === 'upload-analysis' && (
                <UploadAnalysisPage
                  onNavigateToCase={(id) => handleNavigate('case', id)}
                  onOpenReportModal={() => setIsForensicReportOpen(true)}
                />
              )}

              {currentPage === 'copilot' && (
                <CopilotPage
                  initialCaseId={currentCaseId}
                  onNavigateToCase={(id) => handleNavigate('case', id)}
                  onOpenStepUpModal={() => setIsStepUpOpen(true)}
                  onOpenReportModal={() => setIsForensicReportOpen(true)}
                />
              )}

              {currentPage === 'history' && (
                <HistoryPage
                  onNavigateToCase={(id) => handleNavigate('case', id)}
                  onOpenReportModal={() => setIsForensicReportOpen(true)}
                />
              )}

              {currentPage === 'case' && (
                <CaseDetailsPage
                  caseId={currentCaseId}
                  onBack={() => handleNavigate('history')}
                  onOpenReportModal={() => setIsForensicReportOpen(true)}
                  onNavigateToCopilot={() => handleNavigate('copilot')}
                />
              )}

              {currentPage === 'forensic-report' && (
                <ForensicReportPage
                  onOpenReportModal={() => setIsForensicReportOpen(true)}
                />
              )}

              {currentPage === 'training' && (
                <ModelTrainingPage
                  onDeployToEnsemble={(chk) => {
                    showToast({
                      type: 'success',
                      title: 'Checkpoint queued',
                      message: `Model ${chk?.name || 'ensemble'} registered for evaluation.`
                    });
                  }}
                  onNavigateToLive={() => handleNavigate('live-analysis')}
                />
              )}

              {currentPage === 'settings' && (
                <SettingsPage />
              )}

              {currentPage === 'admin' && (
                <AdminPage onNavigateToTraining={() => handleNavigate('training')} />
              )}

              {currentPage === 'privacy' && (
                <PrivacyPolicyPage onBack={() => handleNavigate('dashboard')} />
              )}

              {currentPage === 'terms' && (
                <TermsPage onBack={() => handleNavigate('dashboard')} />
              )}

              {currentPage === '404' && (
                <NotFoundPage 
                  onNavigateHome={() => handleNavigate('dashboard')}
                  onNavigateLive={() => handleNavigate('live-analysis')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Compliance Footer with verified links */}
        <footer className="border-t border-[#18322F] bg-[#060E0D] px-6 py-4 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3 mt-auto">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>VoxShield &middot; Zero-audio retention workspace</span>
          </div>
          
          <div className="flex items-center gap-4 text-[11px]">
            <button
              type="button"
              onClick={() => handleNavigate('privacy')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer underline underline-offset-2"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true" className="text-slate-600">&bull;</span>
            <button
              type="button"
              onClick={() => handleNavigate('terms')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer underline underline-offset-2"
            >
              Terms &amp; Conditions
            </button>
            <span aria-hidden="true" className="text-slate-600">&bull;</span>
            <span className="text-slate-400 font-mono">NIST SP 800-63B</span>
          </div>
        </footer>

      </div>

      {/* Global Cookie Consent Banner */}
      <CookieConsentBanner />

      {/* Global Drawers & Modals */}
      <ForensicReportModal
        isOpen={isForensicReportOpen}
        onClose={() => setIsForensicReportOpen(false)}
        scenario={selectedScenario}
        riskScore={dynamicRiskScore}
      />

      <StepUpVerificationModal
        isOpen={isStepUpOpen}
        onClose={() => setIsStepUpOpen(false)}
        scenario={selectedScenario}
        onVerificationComplete={handleVerificationComplete}
      />

      <MultiChannelAlertModal
        isOpen={isMultiChannelModalOpen}
        onClose={() => setIsMultiChannelModalOpen(false)}
        config={multiChannelConfig}
        onSaveConfig={(newCfg) => {
          setMultiChannelConfig(newCfg);
        }}
        onTriggerTestBroadcast={() => {}}
        dispatchReceipts={dispatchReceipts}
        currentRiskScore={dynamicRiskScore}
      />

      <AlertsAndEscalationDrawer
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        alerts={alerts}
        onAcknowledgeAlert={handleAcknowledgeAlert}
        onAcknowledgeAll={handleAcknowledgeAll}
      />

      <AuditLogsModal
        isOpen={isAuditLogsOpen}
        onClose={() => setIsAuditLogsOpen(false)}
        logs={auditLogs}
      />

      {/* Persistent Floating AI Forensic Copilot Assistant Widget */}
      {currentPage !== 'copilot' && (
        <CopilotFloatingWidget
          currentCaseId={currentCaseId}
          onOpenFullPage={() => handleNavigate('copilot')}
          onOpenStepUpModal={() => setIsStepUpOpen(true)}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LiquidGlassDefs />
        <AppContent />
      </ToastProvider>
    </MotionConfig>
  );
}
