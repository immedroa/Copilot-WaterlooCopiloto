import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  Coins,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  KeyRound,
  Landmark,
  Loader2,
  Lock,
  MapPin,
  Play,
  ShieldAlert,
  Sparkles,
  Ticket,
  Zap,
} from 'lucide-react';
import AdminDashboard from '@/components/AdminDashboard';
import AutoPilotDemo from '@/components/AutoPilotDemo';
import CustomerJourneyWizard, { type JourneyStage } from '@/components/CustomerJourneyWizard';
import DocumentViewerModal, { type DocumentId } from '@/components/DocumentViewerModal';
import DualIngestionModal from '@/components/DualIngestionModal';
import ExportExpedienteModal from '@/components/ExportExpedienteModal';
import PassGovernanceModal from '@/components/PassGovernanceModal';
import ProjectChatWidget from '@/components/ProjectChatWidget';
import RoadmapModal from '@/components/RoadmapModal';
import FriendlyWorkspace from '@/components/FriendlyWorkspace';
import SectionDrawer from '@/components/SectionDrawer';
import SourcesDrawer from '@/components/SourcesDrawer';
import TopBar from '@/components/TopBar';
import { useWorkspace } from '@/hooks/useWorkspace';
import { COPILOT_ADVICE } from '@/lib/copilotAdvice';
import { evaluateSectionLive } from '@/lib/liveEvaluator';
import {
  dispatchSorobanCallBackground,
  generateShortTxHash,
  INITIAL_APPLICATION_PASS,
  type ApplicationPass,
} from '@/lib/passGovernance';
import {
  STATUS_META,
  calculateGlobalScore,
  statusFromScore,
  type SectionStatus,
} from '@/lib/scoring';
import type { Section } from '@/types/workspace';

const FUND_NAME = 'Concurso Innovación Empresarial';
const POSTULATION_CODE = 'PIEC1AQP-2-P-106-26';
const PROJECT_TITLE = 'SuelaTech IA';
const APPLICANT_NAME = 'CALZASUR S.A.C. · RUC 20609841237';
const LEGEND_ORDER: SectionStatus[] = ['rojo', 'amarillo', 'verde'];
const PASS_STORAGE_KEY = 'suelatech:pass:v2';

function checkIsAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const cleanHash = window.location.hash.toLowerCase();
  return cleanPath === '/admin' || cleanPath.endsWith('/admin') || cleanHash.startsWith('#/admin');
}

function loadInitialPass(): ApplicationPass {
  if (typeof window === 'undefined') return INITIAL_APPLICATION_PASS;
  try {
    const raw = window.localStorage.getItem(PASS_STORAGE_KEY);
    if (!raw) return INITIAL_APPLICATION_PASS;
    const parsed = JSON.parse(raw) as Partial<ApplicationPass>;
    if (parsed && parsed.tokenId === 42 && Array.isArray(parsed.auditLog)) {
      return {
        ...INITIAL_APPLICATION_PASS,
        ...parsed,
        network: 'Stellar Soroban Testnet',
        contractAddress: INITIAL_APPLICATION_PASS.contractAddress,
      };
    }
  } catch {
    // Fallback al estado inicial
  }
  return INITIAL_APPLICATION_PASS;
}

function App() {
  const {
    sections,
    sources,
    loading,
    loadError,
    reload,
    updateSection,
    addSource,
    resetDemo,
  } = useWorkspace();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [passGovernanceOpen, setPassGovernanceOpen] = useState(false);
  const [dualIngestionOpen, setDualIngestionOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentId | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [autoPilotOpen, setAutoPilotOpen] = useState(false);
  const [journeyStage, setJourneyStage] = useState<JourneyStage>('auth');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminUrl);
  const [tokenToast, setTokenToast] = useState<string | null>(null);

  // Estado del Pase de Postulación dSBT #042 sincronizado entre pestañas (/ y /admin)
  const [pass, setPass] = useState<ApplicationPass>(loadInitialPass);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminUrl());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify(pass));
    } catch {
      // Ignorar errores de cuota
    }
  }, [pass]);

  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === PASS_STORAGE_KEY && e.newValue) {
        try {
          setPass(JSON.parse(e.newValue) as ApplicationPass);
        } catch {
          // Ignorar JSON inválido
        }
      }
      if (e.key?.startsWith('suelatech:')) {
        void reload();
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [reload]);

  const selectedSection: Section | undefined = useMemo(
    () => sections.find((s) => s.id === selectedId),
    [sections, selectedId],
  );

  const scoreSummary = useMemo(() => calculateGlobalScore(sections), [sections]);

  const statusCounts = useMemo(() => {
    const counts: Record<SectionStatus, number> = { rojo: 0, amarillo: 0, verde: 0 };
    for (const section of sections) counts[statusFromScore(section.score)] += 1;
    return counts;
  }, [sections]);

  // Cobertura global de las subsecciones del formulario PIEC1AQP-2-P-106-26
  const globalSubsectionsStats = useMemo(() => {
    let documented = 0;
    let total = 0;
    for (const sec of sections) {
      const ev = evaluateSectionLive(sec, sources);
      documented += ev.documentedCount;
      total += ev.totalSubsections;
    }
    const pct = total > 0 ? Math.round((documented / total) * 100) : 0;
    return { documented, total, pct };
  }, [sections, sources]);

  const isBudgetSanitized = useMemo(() => {
    const sec3 = sections.find((s) => s.id === 'agente-3-tecnica-presupuesto');
    return Boolean(sec3 && sec3.score >= 4.0);
  }, [sections]);

  const showToast = (msg: string) => {
    setTokenToast(msg);
    setTimeout(() => {
      setTokenToast((prev) => (prev === msg ? null : prev));
    }, 4200);
  };

  // Registrar un ciclo de inferencia autorizado por el dSBT #042 en Stellar Soroban Testnet
  const handleConsumeInference = (action: string, detail: string) => {
    const nowTime = new Date().toLocaleTimeString('es-PE', { hour12: false });
    void dispatchSorobanCallBackground('verify_and_consume', action);
    setPass((prev) => {
      const nextCycle = prev.inferencesUsed + 1;
      const newEvent = {
        id: `evt-${Date.now()}`,
        timestamp: nowTime,
        eventType: 'INFERENCE_AUTH' as const,
        action: `verify_and_consume(#042) ➔ ${action}`,
        detail,
        txHash: generateShortTxHash(action),
        cycleNumber: nextCycle,
      };
      return {
        ...prev,
        inferencesUsed: nextCycle,
        auditLog: [newEvent, ...prev.auditLog],
      };
    });
    showToast(`⚡ TokenGate dSBT #042: ${action} autorizada en Stellar Soroban Testnet`);
  };

  // Registrar un intento de violación de alcance (Prueba Anti-Abuso)
  const handleScopeViolation = (attemptedEntity: string, fileName: string) => {
    const nowTime = new Date().toLocaleTimeString('es-PE', { hour12: false });
    void dispatchSorobanCallBackground('verify_and_consume', `violation:${fileName}`);
    setPass((prev) => {
      const newEvent = {
        id: `evt-viol-${Date.now()}`,
        timestamp: nowTime,
        eventType: 'SCOPE_VIOLATION' as const,
        action: `env.events().publish(("violation", 42)) ➔ HTTP 403`,
        detail: `Intento bloqueado en Soroban: ${fileName} (${attemptedEntity}) no coincide con RUC 20609841237`,
        txHash: generateShortTxHash(fileName),
      };
      return {
        ...prev,
        auditLog: [newEvent, ...prev.auditLog],
      };
    });
    showToast(`⛔ Soroban Smart Contract: Bloqueado intento de ingesta ajena (${fileName})`);
  };

  const openSources = () => {
    setSelectedId(null);
    setSourcesOpen(true);
  };

  const openSection = (section: Section) => {
    setSourcesOpen(false);
    setSelectedId(section.id);
  };

  // Restablecer el puntaje y expediente en la misma página (sin salir del tablero)
  const handleResetWorkspaceScore = async () => {
    setPass(INITIAL_APPLICATION_PASS);
    await resetDemo();
    showToast('🔄 Puntaje y expediente restablecidos al estado inicial (2.8 / 5.0)');
  };

  const handleResetDemo = async () => {
    setPass(INITIAL_APPLICATION_PASS);
    await resetDemo();
    setJourneyStage('auth');
    showToast('🔄 Recorrido reiniciado al Paso 1 (Crear Cuenta / Google SSO)');
  };

  // Subsanar una sección específica en 1 clic (desde Chat, Visor CSV o Modal)
  const handleQuickFixSection = async (sectionId: string) => {
    const advice = COPILOT_ADVICE[sectionId];
    if (!advice) return;
    await updateSection(sectionId, {
      draft: advice.enrichedCompleteDraft,
      score: advice.projectedScore,
      diagnosis: advice.recommendedDiagnosis,
      gap: advice.recommendedGap,
    });

    // Añadir sus adjuntos obligatorios si faltan
    const missingFiles = advice.subsections.filter(
      (s) =>
        s.mandatoryFile &&
        !sources.some((src) =>
          src.name.toLowerCase().includes(s.mandatoryFile!.toLowerCase().slice(0, 8)),
        ),
    );
    for (const mf of missingFiles) {
      if (mf.mandatoryFile) {
        await addSource({
          kind: 'proyecto',
          name: mf.mandatoryFile,
          note: `Verificado por ${advice.agentName} (${mf.code})`,
        });
      }
    }

    handleConsumeInference(
      `Subsanación ${advice.agentName}`,
      `Puntaje elevado a ${advice.projectedScore.toFixed(1)} / 5.0`,
    );
  };

  // Optimizar las 5 secciones del expediente a Verde (Modo Demo Rápido)
  const handleOptimizeAllSections = async () => {
    for (const sec of sections) {
      const advice = COPILOT_ADVICE[sec.id];
      if (advice && sec.score < advice.projectedScore) {
        await updateSection(sec.id, {
          draft: advice.enrichedCompleteDraft,
          score: advice.projectedScore,
          diagnosis: advice.recommendedDiagnosis,
          gap: advice.recommendedGap,
        });
      }
    }
    handleConsumeInference(
      'Afilado Integral de los 5 Bloques (A.1 – E.1)',
      'Todos los bloques superaron 4.4+ / 5.0 y la Llave Maestra quedó desbloqueada.',
    );
  };

  const handleCompleteExport = () => {
    const nowTime = new Date().toLocaleTimeString('es-PE', { hour12: false });
    const finalHash = '8f2c3b4a5f019e3d7a1b2c4e6f8a9d0e1b3c5a7f2d4e6b8c0a2e4f6a8b1c3d5e';
    void dispatchSorobanCallBackground('complete_pass', `token_id:42,hash:${finalHash}`);
    setPass((prev) => ({
      ...prev,
      status: 'COMPLETED',
      completedAt: new Date().toISOString(),
      finalHash,
      auditLog: [
        {
          id: `evt-close-${Date.now()}`,
          timestamp: nowTime,
          eventType: 'PASS_COMPLETED',
          action: 'complete_pass(token_id: 42, final_expediente_hash)',
          detail: `Expediente SuelaTech IA cerrado en Stellar Soroban con Score ${scoreSummary.score.toFixed(
            1,
          )}/5.0 y exportado a formato Inngenius`,
          txHash: generateShortTxHash('complete_pass'),
        },
        ...prev.auditLog,
      ],
    }));
  };

  // Ruta dedicada y exclusiva /admin (oculta de la interfaz del postulante)
  if (isAdminRoute) {
    return (
      <AdminDashboard
        pass={pass}
        sections={sections}
        sources={sources}
        globalScore={scoreSummary.score}
        isEligible={scoreSummary.isEligible}
        onUpdatePass={setPass}
        onOptimizeAllSections={handleOptimizeAllSections}
        onResetDemo={handleResetDemo}
        onBackToWorkspace={() => {
          window.history.pushState({}, '', '/');
          setIsAdminRoute(false);
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0b0d12] font-sans text-zinc-100 antialiased">
      {/* TOAST EN VIVO DE GOBERNANZA TOKENGATE */}
      {tokenToast && (
        <div className="fixed top-5 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-amber-400/50 bg-[#161922]/95 px-4 py-2.5 text-xs font-mono text-amber-200 shadow-2xl shadow-black/90 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          <Zap className="h-4 w-4 text-amber-400 shrink-0" />
          <span>{tokenToast}</span>
        </div>
      )}

      {/* Etapa 1 a 3: Customer Journey Guiado (Auth, Cuestionario, Documentos) */}
      {journeyStage !== 'workspace' ? (
        <CustomerJourneyWizard
          currentStage={journeyStage}
          pass={pass}
          onSelectStage={(st) => setJourneyStage(st)}
          onPreviewDoc={(docId) => setPreviewDoc(docId)}
          onCompleteOnboarding={() => {
            setJourneyStage('workspace');
            showToast(
              'Customer Journey completado: Licencia activa y Tablero de Postulación listo',
            );
          }}
          onOpenPassGovernance={() => setPassGovernanceOpen(true)}
        />
      ) : (
        <>
          {loading && (
            <div className="min-h-screen flex items-center justify-center gap-3 text-sm text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin text-amber-400" />
              <span>Cargando expediente SuelaTech IA...</span>
            </div>
          )}

          {!loading && loadError && (
            <div className="min-h-screen flex items-center justify-center p-6">
              <div
                role="alert"
                className="flex flex-col items-start gap-4 rounded-2xl border border-red-500/40 bg-red-950/30 p-6 max-w-md"
              >
                <div className="flex items-center gap-3 text-red-300">
                  <AlertCircle className="h-5 w-5" />
                  <p className="text-sm">No pudimos cargar el tablero: {loadError}</p>
                </div>
                <button
                  type="button"
                  onClick={reload}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-amber-400 hover:text-amber-300"
                >
                  Reintentar
                </button>
              </div>
            </div>
          )}

          {!loading && !loadError && (
            <FriendlyWorkspace
              sections={sections}
              sources={sources}
              pass={pass}
              globalScore={scoreSummary.score}
              isEligible={scoreSummary.isEligible}
              onOpenSection={openSection}
              onOpenSources={openSources}
              onOpenPassGovernance={() => setPassGovernanceOpen(true)}
              onPreviewDoc={(docId) => setPreviewDoc(docId)}
              onExportExpediente={() => {
                handleCompleteExport();
                setExportModalOpen(true);
              }}
              onOptimizeAll={handleOptimizeAllSections}
              onResetDemo={handleResetWorkspaceScore}
              onOpenChat={() => setChatOpen(true)}
              onBackToJourney={() => setJourneyStage('auth')}
            />
          )}
        </>
      )}

      {/* VENTANA FLOTANTE DEL CHAT COPILOTO ASESOR */}
      <ProjectChatWidget
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        sections={sections}
        sources={sources}
        pass={pass}
        onOpenSection={(sectionId) => setSelectedId(sectionId)}
        onOpenDocViewer={(docId) => setPreviewDoc(docId)}
        onQuickFixSection={handleQuickFixSection}
        onConsumeInference={handleConsumeInference}
      />

      {/* Drawer de la sección seleccionada con herramientas interactivas por agente */}
      {selectedSection && (
        <SectionDrawer
          key={selectedSection.id}
          section={selectedSection}
          sources={sources}
          onClose={() => setSelectedId(null)}
          onSave={updateSection}
          onAddSource={addSource}
          onOpenDocViewer={(docId) => setPreviewDoc(docId)}
          onConsumeInference={handleConsumeInference}
        />
      )}

      {/* Drawer lateral de Fuentes con Dropzone real, SHA-256 y Prueba Anti-Abuso TokenGate */}
      {sourcesOpen && (
        <SourcesDrawer
          sources={sources}
          pass={pass}
          onClose={() => setSourcesOpen(false)}
          onAdd={addSource}
          onPreviewDoc={(docId) => setPreviewDoc(docId)}
          onScopeViolation={handleScopeViolation}
          onDocumentVerified={(fileName, fileHash) =>
            handleConsumeInference(
              `Indexación de ${fileName}`,
              `SHA-256 verificado (${fileHash.slice(0, 18)}...) y vinculado a RUC 20609841237`,
            )
          }
        />
      )}

      {/* Modal de Cabina de Ingesta Dual y Triaje */}
      {dualIngestionOpen && (
        <DualIngestionModal
          pass={pass}
          globalScore={scoreSummary.score}
          onClose={() => setDualIngestionOpen(false)}
          onResetToInitial={handleResetDemo}
          onOptimizeAllSections={handleOptimizeAllSections}
        />
      )}

      {/* Modal de Gobernanza del Pase (Dynamic SBT #042) */}
      {passGovernanceOpen && (
        <PassGovernanceModal
          pass={pass}
          globalScore={scoreSummary.score}
          onClose={() => setPassGovernanceOpen(false)}
        />
      )}

      {/* Modal de Finalización y Exportación de Expediente (Score >= 4.0) */}
      {exportModalOpen && (
        <ExportExpedienteModal
          pass={pass}
          sections={sections}
          globalScore={scoreSummary.score}
          onClose={() => setExportModalOpen(false)}
        />
      )}

      {/* Modal de Roadmap Oficial */}
      {roadmapOpen && <RoadmapModal onClose={() => setRoadmapOpen(false)} />}

      {/* Modal / Figura Flotante: Visor y Saneador de Documentos */}
      {previewDoc && (
        <DocumentViewerModal
          initialDoc={previewDoc}
          isBudgetSanitized={isBudgetSanitized}
          onSanitizeBudget={() => handleQuickFixSection('agente-3-tecnica-presupuesto')}
          onClose={() => setPreviewDoc(null)}
        />
      )}

      {/* Botón Discreto en Esquina: Correr demo (Piloto Automático de punta a punta) */}
      {!autoPilotOpen && (
        <button
          type="button"
          onClick={() => setAutoPilotOpen(true)}
          className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/90 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 shadow-lg shadow-black/60 backdrop-blur-md hover:border-amber-500/60 hover:bg-zinc-800 hover:text-amber-300 transition-all group"
          title="Iniciar demostración guiada de punta a punta"
        >
          <span className="flex h-2 w-2 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
          <Play className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
          <span>Correr demo</span>
        </button>
      )}

      {/* Controlador y Narrador del Piloto Automático */}
      {autoPilotOpen && (
        <AutoPilotDemo
          onClose={() => setAutoPilotOpen(false)}
          setJourneyStage={setJourneyStage}
          setSelectedId={setSelectedId}
          setPreviewDoc={setPreviewDoc}
          setPassGovernanceOpen={setPassGovernanceOpen}
          setSourcesOpen={setSourcesOpen}
          setExportModalOpen={setExportModalOpen}
          handleOptimizeAllSections={handleOptimizeAllSections}
          handleResetWorkspaceScore={handleResetWorkspaceScore}
        />
      )}
    </div>
  );
}

export default App;
