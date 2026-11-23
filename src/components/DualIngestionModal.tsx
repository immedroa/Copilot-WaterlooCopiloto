import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type { ApplicationPass } from '@/lib/passGovernance';

interface DualIngestionModalProps {
  pass: ApplicationPass;
  globalScore: number;
  onClose: () => void;
  onResetToInitial: () => Promise<void>;
  onOptimizeAllSections: () => Promise<void>;
}

const PIPELINE_STEPS = [
  {
    id: 'step-1',
    title: '1. Activación del Pase Único (S/ 600.00 PEN)',
    detail: 'Generación de sessionPassId en estado UNBOUND listo para recibir documentación.',
  },
  {
    id: 'step-2',
    title: '2. Ingesta Zona Izquierda: Marco Normativo del Concurso',
    detail:
      'Indexación de Bases del Concurso Innovación Empresarial, Anexo 3 (Topes: 75% RNR, ≤25% Equipos) y Formulario Oficial.',
  },
  {
    id: 'step-3',
    title: '3. Ingesta Zona Derecha: Expediente Inicial de Calzasur SAC',
    detail:
      'Extracción determinista: RUC 20609841237, CIIU 1520 (Calzado Industrial), Ventas S/ 642,800 y 12 partidas CSV.',
  },
  {
    id: 'step-4',
    title: '4. Slot-Locking On-Chain: Acuñación dSBT #042 en Stellar Soroban Testnet',
    detail:
      'Llamada mint_pass(token_id: 42, ruc_hash, scope_hash, 150) en Persistent Storage. El ticket queda vinculado criptográficamente a Calzasur.',
  },
  {
    id: 'step-5',
    title: '5. Triaje Multiagente Token-Gated (Capa 0 y Capa 1)',
    detail:
      'Los 5 agentes auditan los bloques A.1 a E.1 y encienden el tablero semáforo inicial (Score 2.8 / 5.0).',
  },
];

export default function DualIngestionModal({
  pass,
  globalScore,
  onClose,
  onResetToInitial,
  onOptimizeAllSections,
}: DualIngestionModalProps) {
  const [simulating, setSimulating] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(5);
  const [optimizingAll, setOptimizingAll] = useState(false);

  const handleRunSimulation = async () => {
    setSimulating(true);
    setActiveStepIdx(0);
    for (let i = 0; i <= PIPELINE_STEPS.length; i++) {
      setActiveStepIdx(i);
      await new Promise((r) => setTimeout(r, 550));
    }
    await onResetToInitial();
    setSimulating(false);
  };

  const handleOptimizeAll = async () => {
    setOptimizingAll(true);
    await onOptimizeAllSections();
    setOptimizingAll(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-accent/40 bg-ink-surface p-6 sm:p-8 shadow-2xl shadow-black/90">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 hover:bg-ink-raised hover:text-zinc-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Encabezado */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 border border-accent/30 text-accent">
            <FolderKanban className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-accent/20 px-2.5 py-0.5 text-xs font-mono font-bold text-accent border border-accent/40">
                Arquitectura de Doble Contexto
              </span>
              <span className="rounded bg-emerald-500/20 px-2.5 py-0.5 text-xs font-mono font-bold text-emerald-300 border border-emerald-500/30">
                {pass.tokenFormatted} · Slot RUC {pass.ruc}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-zinc-100">
              Cabina de Ingesta Dual, Anclaje Criptográfico y Triaje Multiagente
            </h2>
            <p className="text-xs text-zinc-400">
              Visualiza o simula en vivo cómo la plataforma cruza las Bases del Concurso con los documentos de la empresa y acuña el candado On-Chain.
            </p>
          </div>
        </div>

        {/* Las 2 Zonas Diferenciadas de Ingesta */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Zona Izquierda: Marco Normativo */}
          <div className="rounded-2xl border border-ink-border bg-ink-base/80 p-4">
            <div className="flex items-center justify-between border-b border-ink-border/60 pb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-accent flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" /> Zona Izquierda: Marco Normativo
              </span>
              <span className="text-[10px] font-mono text-zinc-400">Reglas Oficiales del Concurso</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-center gap-2.5 rounded-xl bg-ink-surface p-2.5 border border-ink-border/60">
                <FileText className="h-4 w-4 text-accent shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-100 truncate">
                    Bases_Concurso_Innovacion_Empresarial.pdf
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Elegibilidad legal, Llave Maestra (40%) y criterios de priorización
                  </p>
                </div>
              </li>
              <li className="flex items-center gap-2.5 rounded-xl bg-ink-surface p-2.5 border border-ink-border/60">
                <FileText className="h-4 w-4 text-accent shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-100 truncate">
                    Anexos_Oficiales_Innovacion_Empresarial.pdf
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Directiva financiera: 75% RNR, ≤25% equipos, 0% usados/publicidad
                  </p>
                </div>
              </li>
              <li className="flex items-center gap-2.5 rounded-xl bg-ink-surface p-2.5 border border-ink-border/60">
                <FileText className="h-4 w-4 text-accent shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-100 truncate">
                    Formulario_Oficial_Postulacion_Concurso.pdf
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Mapeo íntegro de subsecciones A.1 a E.1 (15 páginas)
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Zona Derecha: Expediente Inicial Empresa */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/10 p-4">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-emerald-400" /> Zona Derecha: Expediente Calzasur
              </span>
              <span className="text-[10px] font-mono text-emerald-400">RUC 20609841237</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-center gap-2.5 rounded-xl bg-ink-surface p-2.5 border border-ink-border/60">
                <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-100 truncate">
                    Ficha_RUC_20609841237_Calzasur.pdf
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Activo/Habido · 4 años antigüedad · Ventas 2025: S/ 642,800
                  </p>
                </div>
              </li>
              <li className="flex items-center gap-2.5 rounded-xl bg-ink-surface p-2.5 border border-ink-border/60">
                <FileText className="h-4 w-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-100 truncate">
                    Expediente_Tecnico_SuelaTech_IA.pdf
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Arquitectura React Native + TFLite + ArUco (Brecha TRL 4 sembrada)
                  </p>
                </div>
              </li>
              <li className="flex items-center gap-2.5 rounded-xl bg-ink-surface p-2.5 border border-ink-border/60">
                <FileSpreadsheet className="h-4 w-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-100 truncate">
                    Presupuesto_SuelaTech_IA.csv
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    12 partidas por S/ 260,000 (3 infracciones normativas sembradas)
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Pipeline de Ejecución Paso a Paso */}
        <div className="mt-6 rounded-2xl border border-ink-border bg-ink-base/90 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-2">
                <Cpu className="h-4 w-4 text-accent" />
                <span>Secuencia de Anclaje On-Chain y Triaje Multiagente</span>
              </h3>
              <p className="text-[11px] text-zinc-400">
                Puedes re-ejecutar la simulación frente al jurado para mostrar cómo nace el dSBT #042.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunSimulation}
              disabled={simulating}
              className="inline-flex items-center gap-1.5 rounded-xl border border-accent/50 bg-accent/15 px-3.5 py-2 text-xs font-bold text-accent hover:bg-accent hover:text-ink-base transition-all"
            >
              {simulating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Ejecutando Ingesta y Mint...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Re-Simular Ingesta y Triaje Inicial (2.8 / 5.0)
                </>
              )}
            </button>
          </div>

          <div className="space-y-2">
            {PIPELINE_STEPS.map((st, idx) => {
              const isDone = activeStepIdx > idx;
              const isCurrent = simulating && activeStepIdx === idx;
              return (
                <div
                  key={st.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-xs transition-all ${
                    isCurrent
                      ? 'border-accent bg-accent/15 text-zinc-100 scale-[1.01]'
                      : isDone
                      ? 'border-emerald-500/20 bg-emerald-950/10 text-zinc-300'
                      : 'border-ink-border bg-ink-surface/40 text-zinc-500'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isCurrent ? (
                      <Loader2 className="h-4 w-4 animate-spin text-accent" />
                    ) : isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <span className="inline-block h-4 w-4 rounded-full border border-zinc-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-100">{st.title}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{st.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Acciones Rápidas de Demostración para el Presentador */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-4">
          <div className="text-xs">
            <p className="font-bold text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" /> Atajo de Demostración en Vivo (Afilado Instantáneo)
            </p>
            <p className="text-zinc-300 mt-0.5">
              ¿Quieres mostrar cómo queda el expediente cuando los 5 agentes aprueban todos los bloques (Score 4.6 / 5.0)?
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleOptimizeAll}
              disabled={optimizingAll || simulating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-black hover:bg-emerald-400 transition-all shadow-lg"
            >
              {optimizingAll ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Afilando los 5 Bloques...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Afilar los 5 Bloques a Verde (4.6 / 5.0)
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

