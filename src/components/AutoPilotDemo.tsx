import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  X,
  Sparkles,
  ShieldCheck,
  FileText,
  Bot,
  Layers,
  CheckCircle2,
  ExternalLink,
  Lock,
} from 'lucide-react';
import type { JourneyStage } from '@/components/CustomerJourneyWizard';
import type { DocumentId } from '@/components/DocumentViewerModal';
import { certifyExpedienteOnChain } from '@/lib/passGovernance';

export interface StepMetadata {
  id: number;
  badge: string;
  title: string;
  description: string;
  featureHighlight: string;
  icon: 'lock' | 'layers' | 'bot' | 'file' | 'sparkles' | 'shield' | 'check';
  durationMs: number;
}

const STEPS_METADATA: StepMetadata[] = [
  {
    id: 1,
    badge: 'Paso 1 · Onboarding & Acceso',
    title: 'Inicio de Sesión y Asignación de Licencia PyME',
    description:
      'Iniciamos en la pantalla de bienvenida. El empresario accede con el RUC 20609841237 (Calzasur S.A.C., Arequipa). El sistema le asigna automáticamente la Licencia y Ticket Oficial de Postulación (#042) garantizando exclusividad y bloqueando el reuso por terceros.',
    featureHighlight: 'Slot-Locking con RUC 20609841237 · Ticket Único #042',
    icon: 'lock',
    durationMs: 7500,
  },
  {
    id: 2,
    badge: 'Paso 2 · Triaje Inicial',
    title: 'Diagnóstico Operativo y Perfil de Convocatoria',
    description:
      'El empresario registra sus datos operativos: ventas anuales de S/ 642k (categoría microempresa) y 21.4% de merma en mesa de corte. El sistema perfila la postulación para el fondo de hasta S/ 195,000.',
    featureHighlight: 'Validación de Ventas < 150 UIT · Subsidio RNR 75%',
    icon: 'layers',
    durationMs: 7500,
  },
  {
    id: 3,
    badge: 'Paso 3 · Tablero de Trabajo',
    title: 'Tablero de Control y Detección de Faltas Críticas',
    description:
      'Al ingresar al Workspace, los agentes evalúan el expediente inicial con un puntaje de 2.8 / 5.0 (No Apto). Se detectan 2 observaciones críticas que descalificarían la postulación: el Mérito Innovador (Llave Maestra) y el Presupuesto.',
    featureHighlight: 'Score Inicial: 2.8 / 5.0 · 2 Observaciones Críticas',
    icon: 'bot',
    durationMs: 7500,
  },
  {
    id: 4,
    badge: 'Paso 4 · Bóveda & Presupuesto',
    title: 'Bóveda Documental y Auditoría Financiera en Vivo',
    description:
      'Abrimos el visor del presupuesto interactivo con 12 partidas. La auditoría detecta 3 infracciones normativas: máquina troqueladora de segunda mano (S/ 38k, prohibida por bases), compra de equipos que supera el tope del 25% y falta de segregación del IGV.',
    featureHighlight: 'Auditoría en Tiempo Real de 12 Partidas · Detección de Infracciones Anexo 3',
    icon: 'file',
    durationMs: 8000,
  },
  {
    id: 5,
    badge: 'Paso 5 · Inteligencia Multiagente',
    title: 'Auditoría con los 5 Agentes IA y Saneamiento',
    description:
      'Los 5 Agentes especializados analizan y subsanan el expediente: reasignan los fondos a ensayos en el CITEccal, eliminan la máquina usada e integran métricas duras (mAP@50 91.4%). ¡El score sube a 4.6 / 5.0 (Apto para Adjudicación)!',
    featureHighlight: 'Puntaje Elevado a 4.6 / 5.0 · Criterios Transversales y Verde Aprobados',
    icon: 'sparkles',
    durationMs: 8500,
  },
  {
    id: 6,
    badge: 'Paso 6 · Blockchain & Gobernanza',
    title: 'Gobernanza Criptográfica en Stellar Soroban Testnet',
    description:
      'Aquí entra la tecnología Blockchain: Todo el expediente y sus cambios quedan anclados al Smart Contract en Stellar Soroban Testnet (CCHMCHGU...). Se genera un hash inalterable SHA-256 ligado al RUC 20609841237 que actúa como prueba de integridad ante cualquier auditoría.',
    featureHighlight: 'Smart Contract Testnet Verificado · Respaldo Criptográfico Inalterable',
    icon: 'shield',
    durationMs: 8500,
  },
  {
    id: 7,
    badge: 'Paso 7 · Exportación Final',
    title: 'Expediente Oficial Listo para Postulación',
    description:
      'Con los 5 agentes aprobados y el respaldo criptográfico sellado, el expediente técnico (Bloques A a E) está 100% completo y listo para copiar o cargar en la plataforma oficial del concurso. ¡Demostración de punta a punta completada!',
    featureHighlight: 'Expediente Oficial 100% Aprobado · Listo para Adjudicación de S/ 195,000',
    icon: 'check',
    durationMs: 8500,
  },
];

interface AutoPilotDemoProps {
  onClose: () => void;
  setJourneyStage: (stage: JourneyStage) => void;
  setSelectedId: (id: string | null) => void;
  setPreviewDoc: (doc: DocumentId | null) => void;
  setPassGovernanceOpen: (open: boolean) => void;
  setSourcesOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  handleOptimizeAllSections: () => Promise<void>;
  handleResetWorkspaceScore: () => Promise<void>;
}

export default function AutoPilotDemo({
  onClose,
  setJourneyStage,
  setSelectedId,
  setPreviewDoc,
  setPassGovernanceOpen,
  setSourcesOpen,
  setExportModalOpen,
  handleOptimizeAllSections,
  handleResetWorkspaceScore,
}: AutoPilotDemoProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [liveCertTx, setLiveCertTx] = useState<{ txHash: string; explorerUrl: string } | null>(null);

  // Sincroniza el estado del workspace de forma segura con el paso actual
  useEffect(() => {
    switch (currentStep) {
      case 0: // Paso 1: Onboarding / Auth
        setSelectedId(null);
        setPreviewDoc(null);
        setPassGovernanceOpen(false);
        setSourcesOpen(false);
        setExportModalOpen(false);
        setJourneyStage('auth');
        break;
      case 1: // Paso 2: Cuestionario / Triaje
        setSelectedId(null);
        setPreviewDoc(null);
        setPassGovernanceOpen(false);
        setSourcesOpen(false);
        setExportModalOpen(false);
        setJourneyStage('questionnaire');
        break;
      case 2: // Paso 3: Tablero Workspace y Alertas Críticas (Score Inicial 2.8)
        setSelectedId(null);
        setPreviewDoc(null);
        setPassGovernanceOpen(false);
        setSourcesOpen(false);
        setExportModalOpen(false);
        setJourneyStage('workspace');
        void handleResetWorkspaceScore();
        break;
      case 3: // Paso 4: Bóveda Documental y Visor Presupuesto
        setSelectedId(null);
        setPassGovernanceOpen(false);
        setSourcesOpen(false);
        setExportModalOpen(false);
        setJourneyStage('workspace');
        setPreviewDoc('presupuesto');
        break;
      case 4: // Paso 5: Agentes IA y Optimización a 4.6
        setPreviewDoc(null);
        setPassGovernanceOpen(false);
        setSourcesOpen(false);
        setExportModalOpen(false);
        setJourneyStage('workspace');
        setSelectedId('agente-3-tecnica-presupuesto');
        void handleOptimizeAllSections();
        break;
      case 5: { // Paso 6: Blockchain Stellar Soroban Testnet (Llamada real On-Chain)
        setSelectedId(null);
        setPreviewDoc(null);
        setSourcesOpen(false);
        setExportModalOpen(false);
        setJourneyStage('workspace');
        setPassGovernanceOpen(true);

        // Disparar transacción real on-chain en Stellar Testnet durante el demo
        const nonceHash = `sha256_${Date.now().toString(16)}`;
        void certifyExpedienteOnChain({
          ruc: '20609841237',
          ticketId: 42,
          documentHash: nonceHash,
          score: 460,
        }).then((res) => {
          if (res?.txHash) {
            setLiveCertTx({ txHash: res.txHash, explorerUrl: res.explorerUrl });
          }
        });
        break;
      }
      case 6: // Paso 7: Exportación Final
        setSelectedId(null);
        setPreviewDoc(null);
        setPassGovernanceOpen(false);
        setSourcesOpen(false);
        setJourneyStage('workspace');
        setExportModalOpen(true);
        break;
    }
  }, [currentStep]);

  // Manejo del temporizador de reproducción automática y barra de progreso
  useEffect(() => {
    setProgress(0);
    if (!isPlaying) return;

    const stepDuration = STEPS_METADATA[currentStep]?.durationMs ?? 8000;
    const intervalMs = 100;
    const increment = (intervalMs / stepDuration) * 100;

    const progressTimer = setInterval(() => {
      setProgress((prev) => Math.min(100, prev + increment));
    }, intervalMs);

    const stepTimer = setTimeout(() => {
      if (currentStep < STEPS_METADATA.length - 1) {
        setCurrentStep((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    }, stepDuration);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(stepTimer);
    };
  }, [currentStep, isPlaying]);

  const handleNext = () => {
    if (currentStep < STEPS_METADATA.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  // Atajos de teclado (Espacio, Flechas, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep, isPlaying]);

  const activeStep = STEPS_METADATA[currentStep];

  const renderIcon = (type: StepMetadata['icon']) => {
    switch (type) {
      case 'lock':
        return <Lock className="h-4 w-4 text-amber-400" />;
      case 'layers':
        return <Layers className="h-4 w-4 text-cyan-400" />;
      case 'bot':
        return <Bot className="h-4 w-4 text-red-400" />;
      case 'file':
        return <FileText className="h-4 w-4 text-amber-400" />;
      case 'sparkles':
        return <Sparkles className="h-4 w-4 text-emerald-400" />;
      case 'shield':
        return <ShieldCheck className="h-4 w-4 text-cyan-400" />;
      case 'check':
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    }
  };

  return (
    <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[95%] max-w-2xl animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="relative rounded-2xl border border-amber-500/60 bg-[#0d0f17]/95 p-4 sm:p-5 shadow-2xl shadow-black/95 backdrop-blur-2xl">
        {/* Barra superior de progreso */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-zinc-800 rounded-t-2xl overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Encabezado del Controlador */}
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              {renderIcon(activeStep.icon)}
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 truncate">
              {activeStep.badge}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-xs font-semibold text-zinc-400 hidden sm:inline">
              Paso {activeStep.id} de {STEPS_METADATA.length}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Controles de Reproducción */}
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              title="Paso anterior (←)"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 text-xs font-bold text-amber-300 hover:bg-amber-500/30 transition-colors"
              title={isPlaying ? 'Pausar (Espacio)' : 'Continuar (Espacio)'}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-amber-300" />
                  <span className="hidden sm:inline">Pausar</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-amber-300" />
                  <span className="hidden sm:inline">Continuar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentStep === STEPS_METADATA.length - 1}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              title="Siguiente paso (→)"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <div className="h-4 w-px bg-zinc-800 mx-1" />

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
              title="Salir de la Demostración (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Cuerpo Explicativo del Paso Actual */}
        <div className="mt-3">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <span>{activeStep.title}</span>
          </h4>
          <p className="mt-1 text-xs text-zinc-300 leading-relaxed">
            {activeStep.description}
          </p>

          {/* Badge de Transacción On-Chain en Vivo (Paso 6) */}
          {activeStep.id === 6 && liveCertTx && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl bg-cyan-950/40 border border-cyan-500/40 px-3 py-1.5 text-[11px] font-mono">
              <div className="flex items-center gap-2 truncate">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-cyan-300 font-bold">TX Testnet On-Chain:</span>
                <span className="text-zinc-200 truncate max-w-[200px] sm:max-w-[260px] font-mono">
                  {liveCertTx.txHash}
                </span>
              </div>
              <a
                href={liveCertTx.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-100 font-bold shrink-0 underline"
              >
                <span>stellar.expert</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <div className="mt-2.5 flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-zinc-850">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              {activeStep.featureHighlight}
            </span>

            {/* Stepper de puntos clicables */}
            <div className="flex items-center gap-1.5">
              {STEPS_METADATA.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setCurrentStep(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentStep
                      ? 'w-6 bg-amber-400'
                      : idx < currentStep
                      ? 'w-2 bg-emerald-400'
                      : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                  }`}
                  title={`Ir al paso ${st.id}: ${st.title}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
