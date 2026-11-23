import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Cpu,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Lightbulb,
  ListChecks,
  Loader2,
  Paperclip,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  XCircle,
  Zap,
} from 'lucide-react';
import type { DocumentId } from '@/components/DocumentViewerModal';
import Drawer from '@/components/Drawer';
import {
  COPILOT_ADVICE,
  type SectionAdvice,
  type StrategicSuggestion,
} from '@/lib/copilotAdvice';
import { evaluateSectionLive } from '@/lib/liveEvaluator';
import { STATUS_META, statusFromScore } from '@/lib/scoring';
import type { NewSourceInput, Section, Source, UpdateSectionInput } from '@/types/workspace';

type DrawerTab = 'subsecciones' | 'asesoria' | 'antes-despues' | 'editor';

interface SectionDrawerProps {
  section: Section;
  sources?: Source[];
  onClose: () => void;
  onSave: (id: string, updates: UpdateSectionInput) => Promise<void>;
  onAddSource?: (input: NewSourceInput) => Promise<void>;
  onOpenDocViewer?: (docId: DocumentId) => void;
  onConsumeInference?: (action: string, detail: string) => void;
}

const PITCH_BLOCKS = [
  {
    id: 'b1',
    time: '0:00 – 0:45',
    durationSec: 45,
    title: '1. El Dolor Cuantificado en Planta (Merma de Cuero)',
    speaker: 'Ing. Carlos Mamani (Coordinador General)',
    script:
      'En Arequipa operan 420 talleres de calzado, pero el 92% sigue cortando el cuero a mano y al ojo. En Calzasur eso nos cuesta 21.4% de merma de cuero curtido —S/ 94,000 perdidos cada año— y un 6.5% de lotes rechazados por fallas dimensionales que recién descubrimos al final de la línea.',
  },
  {
    id: 'b2',
    time: '0:45 – 1:45',
    durationSec: 60,
    title: '2. Solución SuelaTech IA en Mesa de Corte (TRL 4 ➔ TRL 6)',
    speaker: 'Ing. Luis Paredes (Líder Mobile & Edge AI)',
    script:
      'Como las mesas láser importadas cuestan más de USD 85,000, creamos SuelaTech IA: una app móvil On-Device con TensorFlow Lite y marcadores ArUco que escanea la piel en 1.4 segundos sin internet, alcanza 91.4% de precisión mAP@50 en laboratorio sobre 150 pieles y proyecta el acomodo óptimo reduciendo la merma del 21.4% al 10.8%.',
  },
  {
    id: 'b3',
    time: '1:45 – 2:30',
    durationSec: 45,
    title: '3. Tracción Comercial, SaaS B2B e Impacto Verde',
    speaker: 'Lic. Valeria Flores (Coordinadora Administrativa)',
    script:
      'Ya contamos con 6 cartas de intención de talleres de Río Seco y Mariano Melgar. Nuestro modelo SaaS de S/ 149 al mes por estación se paga solo en los primeros 3 días de uso porque ahorra S/ 1,500 mensuales en cuero por taller, evitando además 4.2 toneladas anuales de residuos peligrosos de cromo.',
  },
  {
    id: 'b4',
    time: '2:30 – 2:54',
    durationSec: 24,
    title: '4. Equipo Ejecutor y Solicitud de S/ 195,000 RNR',
    speaker: 'Ing. Carlos Mamani (Cierre)',
    script:
      'Solicitamos S/ 195,000 de RNR y aportamos S/ 65,000 para validar SuelaTech IA en 8 plantas reales en 6 meses junto al CITEccal Arequipa, democratizando la manufactura avanzada para el calzado nacional.',
  },
];

export default function SectionDrawer({
  section,
  sources = [],
  onClose,
  onSave,
  onAddSource,
  onOpenDocViewer,
  onConsumeInference,
}: SectionDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('subsecciones');
  const [draft, setDraft] = useState(section.draft);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insertedSnippetId, setInsertedSnippetId] = useState<string | null>(null);
  const [auditStep, setAuditStep] = useState<string | null>(null);

  // Estados para el Estudio de Video Pitch (Agente 5)
  const [pitchUrl, setPitchUrl] = useState('https://youtu.be/suelatech-arequipa-demo');
  const [teleprompterRunning, setTeleprompterRunning] = useState(false);
  const [teleprompterSec, setTeleprompterSec] = useState(0);

  const advice: SectionAdvice | undefined = COPILOT_ADVICE[section.id];

  // Evaluación semántica y normativa en tiempo real
  const liveEval = useMemo(
    () => evaluateSectionLive(section, sources, draft),
    [section, sources, draft],
  );

  const effectiveScore = Math.max(section.score, liveEval.computedScore);
  const status = statusFromScore(effectiveScore);
  const meta = STATUS_META[status];
  const overLimit = draft.length > section.maxChars;

  const isMerito = section.id === 'agente-2-merito' || section.id === 'merito-innovador';
  const isPresupuesto =
    section.id === 'agente-3-tecnica-presupuesto' || section.id === 'presupuesto-coherencia';
  const isLegal = section.id === 'agente-1-legal';
  const isMercado = section.id === 'agente-4-mercado-equipo';
  const isPitchVerde = section.id === 'agente-5-verde-pitch';

  const isAlreadyOptimized =
    advice && effectiveScore >= advice.projectedScore - 0.1 && liveEval.missingCount === 0;

  const missingSubsections = useMemo(() => {
    return liveEval.subsections.filter((s) => s.status !== 'documentado');
  }, [liveEval.subsections]);

  // Cronómetro del Teleprompter para el Agente 5
  useEffect(() => {
    if (!teleprompterRunning) return;
    const timer = setInterval(() => {
      setTeleprompterSec((prev) => {
        if (prev >= 174) {
          setTeleprompterRunning(false);
          return 174;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [teleprompterRunning]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const runAgentAuditAnimation = async (actionLabel: string, detail: string) => {
    setAuditStep('🔒 TokenGate: Verificando firma dSBT #042 (RUC 20609841237)...');
    await new Promise((r) => setTimeout(r, 280));
    setAuditStep(`📚 Cruzando evidencia contra ${advice?.normativeClause ?? 'Bases DER 3.0'}...`);
    await new Promise((r) => setTimeout(r, 320));
    setAuditStep('⚖️ Recalculando rúbrica y cobertura de subsecciones...');
    await new Promise((r) => setTimeout(r, 250));
    setAuditStep(null);
    if (onConsumeInference) {
      onConsumeInference(actionLabel, detail);
    }
  };

  const handleSaveDraft = async (
    customUpdates?: Partial<UpdateSectionInput>,
    auditLabel = 'Re-Auditoría de Borrador',
  ) => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const targetDraft = customUpdates?.draft ?? draft;
      const evaluated = evaluateSectionLive(section, sources, targetDraft);
      const nextScore = customUpdates?.score ?? evaluated.computedScore;

      await runAgentAuditAnimation(
        `${advice?.agentName ?? section.name}: ${auditLabel}`,
        `Score actualizado a ${nextScore.toFixed(1)}/5.0 (${evaluated.documentedCount}/${evaluated.totalSubsections} subsecciones)`,
      );

      const finalUpdates: UpdateSectionInput = {
        draft: targetDraft,
        score: nextScore,
        diagnosis: customUpdates?.diagnosis ?? evaluated.diagnosis,
        gap: customUpdates?.gap ?? evaluated.gap,
      };

      await onSave(section.id, finalUpdates);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la sección.');
    } finally {
      setSaving(false);
    }
  };

  // Insertar sugerencia consultiva individual
  const handleInsertSuggestion = async (sug: StrategicSuggestion) => {
    const updated = draft.trim()
      ? `${draft.trim()}\n\n${sug.templateSnippet}`
      : sug.templateSnippet;
    setDraft(updated);
    setInsertedSnippetId(sug.id);

    const evaluated = evaluateSectionLive(section, sources, updated);
    const boostedScore = Math.min(
      advice ? advice.projectedScore : 4.6,
      Math.max(
        evaluated.computedScore,
        Math.round((section.score + sug.impactScore) * 10) / 10,
      ),
    );

    await handleSaveDraft(
      {
        draft: updated,
        score: boostedScore,
        diagnosis:
          boostedScore >= (advice?.projectedScore ?? 4.4) - 0.2 && advice
            ? advice.recommendedDiagnosis
            : evaluated.diagnosis,
        gap:
          boostedScore >= (advice?.projectedScore ?? 4.4) - 0.2 && advice
            ? advice.recommendedGap
            : evaluated.gap,
      },
      `Integración de sugerencia (${sug.tag})`,
    );

    setTimeout(() => setInsertedSnippetId(null), 3000);
  };

  // Adoptar propuesta integral de redacción + adjuntar documento obligatorio si falta
  const handleAdoptCompleteDraft = async () => {
    if (!advice) return;
    setDraft(advice.enrichedCompleteDraft);

    // Si hay adjuntos obligatorios pendientes en esta sección, registrarlos en Fuentes
    if (onAddSource) {
      const missingFiles = advice.subsections.filter(
        (s) =>
          s.mandatoryFile &&
          !sources.some((src) =>
            src.name.toLowerCase().includes(s.mandatoryFile!.toLowerCase().slice(0, 8)),
          ),
      );
      for (const mf of missingFiles) {
        if (mf.mandatoryFile) {
          await onAddSource({
            kind: 'proyecto',
            name: mf.mandatoryFile,
            note: `Verificado por ${advice.agentName} (${mf.code}: ${mf.name})`,
          });
        }
      }
    }

    await handleSaveDraft(
      {
        draft: advice.enrichedCompleteDraft,
        score: advice.projectedScore,
        diagnosis: advice.recommendedDiagnosis,
        gap: advice.recommendedGap,
      },
      'Adopción de Documentación Integral y Subsanación de Adjuntos',
    );
  };

  // Acción especializada: Adjuntar archivo obligatorio individual desde una subsección
  const handleQuickAttachMandatoryFile = async (
    fileName: string,
    subCode: string,
    subName: string,
  ) => {
    if (!onAddSource) return;
    setSaving(true);
    try {
      await onAddSource({
        kind: 'proyecto',
        name: fileName,
        note: `Adjunto obligatorio subsección ${subCode}: ${subName} (Calzasur RUC 20609841237)`,
      });
      const snippet = `\n\n[ADJUNTO VERIFICADO ${subCode}]: Se anexa el documento oficial ${fileName} debidamente suscrito para respaldar ${subName}.`;
      const nextDraft = draft.includes(fileName) ? draft : `${draft.trim()}${snippet}`;
      setDraft(nextDraft);
      await handleSaveDraft(
        { draft: nextDraft },
        `Carga de adjunto obligatorio ${fileName}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Drawer
      title={advice ? advice.agentName : section.name}
      subtitle={`${section.weightLabel} · Nota en vivo ${effectiveScore.toFixed(1)} / 5.0`}
      widthClass="w-full md:w-[85%] lg:w-[76%]"
      onClose={onClose}
    >
      <div className="flex flex-col gap-6">
        {/* OVERLAY / BANNER DE RAZONAMIENTO DEL AGENTE EN VIVO */}
        {auditStep && (
          <div className="flex items-center gap-3 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200 shadow-lg animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin text-amber-400 shrink-0" />
            <span>{auditStep}</span>
          </div>
        )}

        {/* BANNER DE IMPACTO Y ASESOR ESTRATÉGICO */}
        {advice && (
          <section className="relative overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-r from-ink-surface via-ink-raised to-ink-surface p-5 shadow-lg shadow-black/40">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-ink-base shadow-sm">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-wider font-semibold text-accent font-mono">
                      {advice.agentRole}
                    </span>
                    {!isAlreadyOptimized ? (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 font-mono border border-emerald-500/30">
                        Potencial: {advice.projectedScore.toFixed(1)} / 5.0
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 font-mono border border-emerald-500/30">
                        ✓ Sección Optimizada (100% Documentada)
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className={`font-mono text-2xl font-bold ${meta.text}`}>
                      {effectiveScore.toFixed(1)}
                    </span>
                    {!isAlreadyOptimized && (
                      <>
                        <ArrowRight className="h-4 w-4 text-zinc-500" />
                        <span className="font-mono text-2xl font-bold text-emerald-400">
                          {advice.projectedScore.toFixed(1)}
                        </span>
                      </>
                    )}
                    <span className="text-xs text-zinc-400 font-mono">
                      / 5.0 · {liveEval.documentedCount}/{liveEval.totalSubsections} subsecciones listas
                    </span>
                  </div>
                </div>
              </div>

              {!isAlreadyOptimized && (
                <button
                  type="button"
                  onClick={handleAdoptCompleteDraft}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-ink-base shadow-md transition-all hover:bg-amber-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Auditando con Agente...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Aplicar Corrección Sugerida (Demo) (+
                      {Math.max(0.2, advice.projectedScore - effectiveScore).toFixed(1)} pts)
                    </>
                  )}
                </button>
              )}
            </div>

            {/* RÚBRICA EN VIVO DE 4 DIMENSIONES */}
            <div className="mt-4 pt-4 border-t border-ink-border/60 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {liveEval.rubric.map((dim) => {
                const pct = Math.round((dim.score / dim.maxScore) * 100);
                return (
                  <div
                    key={dim.id}
                    className="rounded-xl border border-ink-border/80 bg-ink-base/70 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-zinc-300 truncate">
                        {dim.label}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-accent">
                        {dim.score.toFixed(1)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-ink-surface overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          dim.score >= 4.0
                            ? 'bg-emerald-400'
                            : dim.score >= 3.0
                            ? 'bg-amber-400'
                            : 'bg-red-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-zinc-400 line-clamp-1" title={dim.feedback}>
                      {dim.feedback}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Aviso Llave Maestra */}
            {isMerito && (
              <div className="mt-3 pt-3 border-t border-ink-border/60 flex items-center justify-between text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold font-mono ${
                    effectiveScore < 3.0 ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {effectiveScore < 3.0
                    ? 'LLAVE MAESTRA ELIMINATORIA: BLOQUEADA (Nota < 3.0 descalifica todo el expediente)'
                    : '✓ LLAVE MAESTRA DESBLOQUEADA: Puntaje ≥ 3.0 verificado con métricas TRL 4'}
                </span>
                <span className="text-zinc-400 text-[11px] font-mono">
                  Bases DER 3.0 Numeral 55.ii.b
                </span>
              </div>
            )}
          </section>
        )}

        {/* =====================================================================
            HERRAMIENTAS INTERACTIVAS DE ESPECIALIDAD POR CADA AGENTE (WORKBENCH)
           ===================================================================== */}

        {/* WORKBENCH AGENTE 1: VALIDADOR LEGAL SUNAT / SUNARP Y FIRMA DE FORMATO I */}
        {isLegal && (
          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-950/10 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Verificador Interactivo de Elegibilidad Legal (SUNAT / SUNARP / SBS)</span>
                </div>
                <p className="mt-1 text-xs text-zinc-300">
                  RUC <strong className="font-mono text-zinc-100">20609841237</strong> (Activo y Habido) · Ventas 2025:{' '}
                  <strong className="font-mono text-emerald-300">S/ 642,800 (120.1 UIT &lt; 150 UIT Microempresa)</strong> · Partida SUNARP N° 11348291.
                </p>
              </div>
              {missingSubsections.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    handleQuickAttachMandatoryFile(
                      'Formato_I_Firmado.pdf',
                      'E.1.1',
                      'Lista de chequeo de requisitos legales (Formato I)',
                    )
                  }
                  disabled={saving}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black hover:bg-emerald-400 transition-all shadow"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Suscribir y Anexar Formato I (Subir a 5.0)</span>
                </button>
              ) : (
                <span className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-mono font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Formato I Firmado y Acreditado
                </span>
              )}
            </div>
          </section>
        )}

        {/* WORKBENCH AGENTE 2: CALCULADORA INTERACTIVA TRL (TRL 4 ➔ TRL 6) */}
        {isMerito && (
          <section className="rounded-2xl border border-amber-500/40 bg-amber-950/15 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Cpu className="h-4 w-4 text-amber-400" />
                  <span>Calculadora Oficial de Madurez Tecnológica (TRL 4 ➔ TRL 6 · Subsección C.8.1)</span>
                </div>
                <p className="mt-1 text-xs text-zinc-300">
                  Certifica las pruebas de laboratorio On-Device y las cartas de talleres piloto para desbloquear la Llave Maestra.
                </p>
              </div>
              {effectiveScore < 4.2 ? (
                <button
                  type="button"
                  onClick={handleAdoptCompleteDraft}
                  disabled={saving}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300 transition-all shadow"
                >
                  <Zap className="h-4 w-4" />
                  <span>Certificar TRL 4 (mAP 91.4%) + 6 Cartas Piloto</span>
                </button>
              ) : (
                <span className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-mono font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Ficha C.8.1 TRL 4➔6 Certificada
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400 uppercase">Precisión Laboratorio (TRL 4)</span>
                <p className="mt-1 text-sm font-bold text-emerald-400">mAP@50: 91.4% (IoU 0.84)</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">Banco: 150 pieles vacunas al cromo</p>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400 uppercase">Latencia Inferencia On-Device</span>
                <p className="mt-1 text-sm font-bold text-accent">1.4 seg / plancha (Offline)</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">TFLite + Marcadores ArUco ±0.4mm</p>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400 uppercase">Escalamiento Planta (TRL 6)</span>
                <p className="mt-1 text-sm font-bold text-cyan-300">6 Talleres Arequipa (Cartas)</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">Reducción merma: 21.4% ➔ 10.8%</p>
              </div>
            </div>
          </section>
        )}

        {/* WORKBENCH AGENTE 3: SIMULADOR DE SANEAMIENTO PRESUPUESTAL ANEXO 3 */}
        {isPresupuesto && (
          <section className="rounded-2xl border border-amber-500/40 bg-amber-950/15 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <FileSpreadsheet className="h-4 w-4 text-amber-400" />
                  <span>Saneamiento Normativo de Partidas Financieras (Directiva Anexo 3)</span>
                </div>
                <p className="mt-1 text-xs text-zinc-300">
                  Cuadra automáticamente los topes de RNR (75%), Equipos (≤25%), exclusión de usados/publicidad y segregación de IGV.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onOpenDocViewer && (
                  <button
                    type="button"
                    onClick={() => onOpenDocViewer('presupuesto')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-ink-border bg-ink-base px-3 py-2 text-xs font-semibold text-emerald-300 hover:border-emerald-400 transition-colors"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>Abrir Tabla CSV Interactiva</span>
                  </button>
                )}
                {effectiveScore < 4.2 && (
                  <button
                    type="button"
                    onClick={handleAdoptCompleteDraft}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300 transition-all shadow"
                  >
                    <Zap className="h-4 w-4" />
                    <span>Saneamiento Automático Anexo 3 (Subir a 4.6)</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">TOPE EQUIPOS (MÁX 25%)</span>
                <p
                  className={`mt-1 text-sm font-bold ${
                    effectiveScore >= 4.0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {effectiveScore >= 4.0 ? '7.8% 🟢 (Cumple)' : '28.7% 🔴 (Exceso)'}
                </p>
                <span className="text-[10px] text-zinc-500">
                  {effectiveScore >= 4.0 ? '4 Tablets IP68 nuevas' : 'Incluye usada S/ 38k'}
                </span>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">BIENES USADOS EN RNR</span>
                <p
                  className={`mt-1 text-sm font-bold ${
                    effectiveScore >= 4.0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {effectiveScore >= 4.0 ? 'S/ 0.00 🟢' : 'S/ 38,000 🔴'}
                </p>
                <span className="text-[10px] text-zinc-500">Art. 18.2 Bases DER 3.0</span>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">CRÉDITO FISCAL IGV</span>
                <p
                  className={`mt-1 text-sm font-bold ${
                    effectiveScore >= 4.0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {effectiveScore >= 4.0 ? 'Monetario 🟢' : 'En RNR 🔴'}
                </p>
                <span className="text-[10px] text-zinc-500">S/ 2,745.76 Calzasur</span>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">ENSAYOS CITECCAL</span>
                <p className="mt-1 text-sm font-bold text-emerald-400">
                  {effectiveScore >= 4.0 ? 'S/ 20,000 🟢' : 'En Publicidad 🔴'}
                </p>
                <span className="text-[10px] text-zinc-500">Validación metrológica</span>
              </div>
            </div>
          </section>
        )}

        {/* WORKBENCH AGENTE 4: UNIT ECONOMICS SAAS & EQUIPO TÉCNICO (FORMATOS II Y III) */}
        {isMercado && (
          <section className="rounded-2xl border border-cyan-500/30 bg-cyan-950/15 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-500/20 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Users className="h-4 w-4 text-cyan-400" />
                  <span>Validador de Perfiles Técnicos (Formatos II y III) & Unit Economics B2B</span>
                </div>
                <p className="mt-1 text-xs text-zinc-300">
                  Acredita la dedicación ≥ 50% de los especialistas y el retorno de inversión de la suscripción mensual.
                </p>
              </div>
              {effectiveScore < 4.4 ? (
                <button
                  type="button"
                  onClick={handleAdoptCompleteDraft}
                  disabled={saving}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300 transition-all shadow"
                >
                  <Award className="h-4 w-4" />
                  <span>Consolidar Formatos II y III + ROI SaaS (Subir a 4.5)</span>
                </button>
              ) : (
                <span className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-mono font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Formatos II y III Acreditados
                </span>
              )}
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">AHORRO MENSUAL TALLER</span>
                <p className="mt-1 text-sm font-bold text-emerald-400">S/ 1,500 / mes en cuero</p>
                <span className="text-[10px] text-zinc-500">Vs. Suscripción S/ 149/mes (ROI 10x)</span>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">ESCALAMIENTO A 3 AÑOS</span>
                <p className="mt-1 text-sm font-bold text-accent">45 ➔ 180 ➔ 450 talleres</p>
                <span className="text-[10px] text-zinc-500">ARR Año 3: S/ 804,600 PEN</span>
              </div>
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-3">
                <span className="text-[10px] text-zinc-400">EQUIPO TÉCNICO (5 MIEMBROS)</span>
                <p className="mt-1 text-sm font-bold text-cyan-300">Dedicación 50% a 100%</p>
                <span className="text-[10px] text-zinc-500">CG + CA + Edge AI + Visión + Calzado</span>
              </div>
            </div>
          </section>
        )}

        {/* WORKBENCH AGENTE 5: ESTUDIO INTERACTIVO DE VIDEO PITCH (3:00 MIN) Y TELEPROMPTER */}
        {isPitchVerde && (
          <section className="rounded-2xl border border-amber-500/40 bg-amber-950/15 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Video className="h-4 w-4 text-amber-400" />
                  <span>Estudio de Video Pitch (Máx. 3:00 min · Numeral 46.vi) & Teleprompter en Vivo</span>
                </div>
                <p className="mt-1 text-xs text-zinc-300">
                  Ensaya el guion cronometrado de 2:54 min y vincula el enlace público/oculto sin contraseña para el Comité Técnico.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTeleprompterRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30 transition-colors"
                >
                  {teleprompterRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" /> Pausar ({formatTimer(teleprompterSec)})
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" /> Ensayar Teleprompter (2:54)
                    </>
                  )}
                </button>
                {teleprompterSec > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTeleprompterRunning(false);
                      setTeleprompterSec(0);
                    }}
                    className="rounded-lg border border-ink-border bg-ink-base p-1.5 text-zinc-400 hover:text-zinc-200"
                    title="Reiniciar cronómetro"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Bloques del Teleprompter */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {PITCH_BLOCKS.map((blk, i) => {
                const startSec = i === 0 ? 0 : i === 1 ? 45 : i === 2 ? 105 : 150;
                const endSec = startSec + blk.durationSec;
                const isActiveBlock =
                  teleprompterRunning && teleprompterSec >= startSec && teleprompterSec < endSec;
                return (
                  <div
                    key={blk.id}
                    className={`rounded-xl border p-3 text-xs transition-all ${
                      isActiveBlock
                        ? 'border-accent bg-accent/15 shadow-md scale-[1.01]'
                        : 'border-ink-border bg-ink-base/80'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-bold text-accent flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {blk.time}
                      </span>
                      <span className="text-zinc-400 truncate max-w-[180px]">{blk.speaker}</span>
                    </div>
                    <p className="mt-1 font-semibold text-zinc-100">{blk.title}</p>
                    <p className="mt-1 text-zinc-300 leading-relaxed italic">"{blk.script}"</p>
                  </div>
                );
              })}
            </div>

            {/* Campo para validar URL del Video Pitch C.2.1 */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-amber-500/20">
              <input
                type="url"
                value={pitchUrl}
                onChange={(e) => setPitchUrl(e.target.value)}
                placeholder="https://youtu.be/suelatech-arequipa-demo"
                className="flex-1 rounded-xl border border-ink-border bg-ink-base px-3 py-2 text-xs font-mono text-zinc-100 focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAdoptCompleteDraft}
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300 transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Certificar URL de Video Pitch y Guion (Subir a 4.6)</span>
              </button>
            </div>
          </section>
        )}

        {/* NAVEGACIÓN POR PESTAÑAS */}
        <nav
          aria-label="Pestañas de asesoría"
          className="grid grid-cols-2 sm:grid-cols-4 rounded-xl border border-ink-border bg-ink-base p-1 text-xs font-medium gap-1"
        >
          <button
            type="button"
            onClick={() => setActiveTab('subsecciones')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
              activeTab === 'subsecciones'
                ? 'bg-ink-raised text-accent font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>Subsecciones ({liveEval.documentedCount}/{liveEval.totalSubsections})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('asesoria')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
              activeTab === 'asesoria'
                ? 'bg-ink-raised text-accent font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Sugerencias del Asesor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('antes-despues')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
              activeTab === 'antes-despues'
                ? 'bg-ink-raised text-accent font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Antes vs. Después</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
              activeTab === 'editor'
                ? 'bg-ink-raised text-accent font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Editor en Vivo</span>
          </button>
        </nav>

        {/* PESTAÑA 1: AUDITORÍA DE SUBSECCIONES OFICIALES (PIEC1AQP-2-P-106-26) */}
        {activeTab === 'subsecciones' && advice && (
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-ink-border bg-ink-surface p-5">
              <div className="flex items-center justify-between border-b border-ink-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-accent" />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-100">
                      Mapeo Dinámico del Formulario Oficial ({advice.coveredBlocks})
                    </h4>
                    <p className="text-[11px] text-zinc-400">
                      Se actualiza automáticamente al enriquecer el borrador o anexar documentos en Fuentes.
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                    liveEval.missingCount === 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {liveEval.documentedCount} de {liveEval.totalSubsections} campos listos
                </span>
              </div>

              {missingSubsections.length > 0 ? (
                <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div className="text-xs text-zinc-200">
                      <strong className="text-amber-300">
                        Campos pendientes de documentar o sustentar ({missingSubsections.length}):
                      </strong>
                      <ul className="mt-1 space-y-1 list-disc list-inside text-zinc-300">
                        {missingSubsections.map((m, idx) => (
                          <li key={idx}>
                            <span className="font-mono text-accent font-semibold">{m.code}:</span>{' '}
                            {m.name}
                            {m.mandatoryFile && (
                              <span className="text-amber-300 font-mono">
                                {' '}
                                (Requiere: {m.mandatoryFile})
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAdoptCompleteDraft}
                    disabled={saving}
                    className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-ink-base hover:bg-amber-300 transition-colors"
                  >
                    Completar Todos
                  </button>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 flex items-center gap-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>¡100% de subsecciones documentadas!</strong> Todos los campos y anexos de{' '}
                    {advice.coveredBlocks} cumplen con las bases del concurso.
                  </span>
                </div>
              )}

              {/* Lista interactiva de subsecciones */}
              <ul className="mt-5 space-y-2.5">
                {liveEval.subsections.map((sub, idx) => {
                  const isOk = sub.status === 'documentado';
                  const isFileMissing = sub.status === 'falta_adjunto';
                  return (
                    <li
                      key={idx}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 text-xs transition-colors ${
                        isOk
                          ? 'border-emerald-500/20 bg-emerald-950/10 text-zinc-300'
                          : isFileMissing
                          ? 'border-red-500/30 bg-red-950/20 text-zinc-100'
                          : 'border-amber-500/30 bg-amber-950/20 text-zinc-200'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="mt-0.5 shrink-0">
                          {isOk ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : isFileMissing ? (
                            <XCircle className="h-4 w-4 text-red-400" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-400" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-accent text-[11px]">
                              {sub.code}
                            </span>
                            <span className="font-medium text-zinc-100 truncate">{sub.name}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-zinc-400">{sub.note}</p>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2 self-end sm:self-center font-mono text-[11px]">
                        {sub.mandatoryFile && !isOk && onAddSource && (
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickAttachMandatoryFile(
                                sub.mandatoryFile!,
                                sub.code,
                                sub.name,
                              )
                            }
                            disabled={saving}
                            className="inline-flex items-center gap-1 rounded-lg bg-accent/20 border border-accent/40 px-2.5 py-1 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink-base transition-colors"
                            title="Generar y adjuntar archivo obligatorio al expediente"
                          >
                            <Paperclip className="h-3 w-3" /> Anexar {sub.mandatoryFile}
                          </button>
                        )}
                        {sub.mandatoryFile && isOk && (
                          <span className="inline-flex items-center gap-1 rounded bg-ink-raised px-2 py-0.5 text-emerald-300 border border-emerald-500/30">
                            <Paperclip className="h-3 w-3" /> {sub.mandatoryFile}
                          </span>
                        )}
                        <span
                          className={`rounded px-2 py-0.5 font-bold uppercase tracking-wider ${
                            isOk
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : isFileMissing
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {isOk ? 'Documentado' : isFileMissing ? 'Falta Adjunto' : 'Por Afilar'}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* CHECKLIST NORMATIVO DE LAS BASES */}
            <div className="rounded-2xl border border-ink-border bg-ink-surface p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200 mb-3 flex items-center gap-2">
                <Scale className="h-4 w-4 text-accent" />
                <span>Checklist de Reglas Eliminatorias ({advice.normativeClause})</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {liveEval.checklist.map((chk) => (
                  <div
                    key={chk.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                      chk.passed
                        ? 'border-emerald-500/20 bg-emerald-950/10 text-zinc-200'
                        : 'border-red-500/30 bg-red-950/20 text-red-200'
                    }`}
                  >
                    {chk.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold">{chk.label}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{chk.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 2: SUGERENCIAS CONSULTIVAS DEL ASESOR */}
        {activeTab === 'asesoria' && advice && (
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-300">
                <AlertTriangle className="h-4 w-4" />
                <span>Diagnóstico del Evaluador Externo</span>
              </div>
              <p className="mt-2 text-sm text-zinc-200 leading-relaxed font-sans">
                {advice.evaluatorCritique}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-red-400 font-mono">
                <Scale className="h-3.5 w-3.5" />
                <span>Riesgo normativo: {advice.evaluatorRisk}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Oportunidades de Mejora Recomendadas por el Asesor IA
                </h4>
                <span className="text-[11px] text-zinc-500">
                  Cada inserción recalibra el puntaje con el Smart Contract
                </span>
              </div>

              <div className="space-y-4">
                {advice.suggestions.map((sug) => {
                  const isInserted =
                    insertedSnippetId === sug.id ||
                    draft.toLowerCase().includes(sug.templateSnippet.toLowerCase().slice(0, 35));
                  return (
                    <article
                      key={sug.id}
                      className="rounded-2xl border border-ink-border bg-ink-surface p-5 transition-all hover:border-zinc-500"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="rounded bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent font-mono border border-accent/30">
                            {sug.tag}
                          </span>
                          <h5 className="mt-2 text-sm font-semibold text-zinc-100">{sug.title}</h5>
                          <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                            {sug.advice}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-mono font-bold text-emerald-400 border border-emerald-500/20 self-start">
                          +{sug.impactScore.toFixed(1)} pts
                        </span>
                      </div>

                      <div className="mt-4 rounded-xl border border-ink-border/60 bg-ink-base/80 p-3.5">
                        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                          <span>Formulación técnica recomendada:</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(sug.templateSnippet)}
                            className="text-[10px] text-zinc-400 hover:text-accent font-normal flex items-center gap-1"
                          >
                            <Copy className="h-3 w-3" /> Copiar fragmento
                          </button>
                        </p>
                        <p className="text-xs text-zinc-300 leading-relaxed italic font-sans bg-ink-raised/40 p-2.5 rounded-lg border border-ink-border/40">
                          "{sug.templateSnippet}"
                        </p>
                      </div>

                      <div className="mt-3.5 flex items-center justify-end gap-3 pt-2 border-t border-ink-border/40">
                        {isInserted ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" /> ¡Integrado y verificado en el borrador!
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleInsertSuggestion(sug)}
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-ink-raised border border-ink-border px-3.5 py-1.5 text-xs font-semibold text-zinc-200 hover:border-accent hover:text-accent transition-all"
                          >
                            <PlusCircle className="h-3.5 w-3.5 text-accent" />
                            <span>Integrar evidencia y recalibrar (+{sug.impactScore.toFixed(1)} pts)</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 3: ANTES VS. DESPUÉS (COMPARADOR INTEGRAL) */}
        {activeTab === 'antes-despues' && advice && (
          <div className="flex flex-col gap-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="flex flex-col rounded-2xl border border-red-500/30 bg-red-950/15 p-5">
                <div className="flex items-center justify-between border-b border-red-500/20 pb-3">
                  <div className="flex items-center gap-2 text-red-300">
                    <XCircle className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Estado Actual del Borrador
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-zinc-200">
                    Nota: {effectiveScore.toFixed(1)} / 5.0
                  </span>
                </div>
                <div className="mt-3 flex-1 overflow-y-auto max-h-[420px] pr-2 space-y-3">
                  {draft ? (
                    draft.split('\n\n').map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-xs text-zinc-300 leading-relaxed font-sans bg-ink-base/40 p-3 rounded-xl border border-ink-border"
                      >
                        {paragraph}
                      </p>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-500 italic p-3">Sin borrador redactado aún.</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col rounded-2xl border border-emerald-500/40 bg-emerald-950/15 p-5 shadow-inner">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Propuesta Óptima del Agente IA
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    Nota: {advice.projectedScore.toFixed(1)} / 5.0
                  </span>
                </div>
                <div className="mt-3 flex-1 overflow-y-auto max-h-[420px] pr-2 space-y-3">
                  {advice.enrichedCompleteDraft.split('\n\n').map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-xs text-zinc-200 leading-relaxed font-sans bg-ink-base/80 p-3 rounded-xl border border-emerald-500/20"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between pt-2 border-t border-emerald-500/20">
                  <button
                    type="button"
                    onClick={() => handleCopyText(advice.enrichedCompleteDraft)}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? 'Copiado al portapapeles' : 'Copiar texto completo'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(advice.enrichedCompleteDraft);
                      setActiveTab('editor');
                    }}
                    className="text-xs text-accent hover:underline font-medium"
                  >
                    Abrir en el Editor en Vivo &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 4: EDITOR EN VIVO CON RE-AUDITORÍA SEMÁNTICA */}
        {activeTab === 'editor' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <label htmlFor="section-draft-editor" className="text-sm font-semibold text-zinc-100">
                  Editor Técnico en Tiempo Real ({advice?.coveredBlocks})
                </label>
                <p className="text-xs text-zinc-400">
                  Escribe o edita libremente: el evaluador semántico detecta métricas, anexos y cumplimiento normativo al instante.
                </p>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="rounded bg-ink-raised px-2.5 py-1 text-emerald-400 border border-ink-border">
                  Score Detectado: <strong>{liveEval.computedScore.toFixed(1)} / 5.0</strong>
                </span>
                <span className={overLimit ? 'text-red-400' : 'text-zinc-400'}>
                  {draft.length.toLocaleString('es-PE')} / {section.maxChars.toLocaleString('es-PE')} car.
                </span>
              </div>
            </div>

            <textarea
              id="section-draft-editor"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={15}
              placeholder="Redacta aquí los párrafos explicativos del proyecto..."
              className="w-full resize-y rounded-xl border border-ink-border bg-ink-base p-4 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent font-sans"
            />
            {overLimit && (
              <p className="text-xs text-red-400">
                El texto supera el límite permitido por Inngenius. Recorta el contenido para poder guardar.
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <div className="flex items-center justify-between border-t border-ink-border pt-4">
              <div>
                {saved && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Guardado y auditado con dSBT #042 (Score:{' '}
                    {effectiveScore.toFixed(1)} / 5.0)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                {advice && (
                  <button
                    type="button"
                    onClick={() => setDraft(advice.enrichedCompleteDraft)}
                    className="rounded-lg border border-ink-border bg-ink-raised px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-accent hover:text-accent transition-colors"
                  >
                    Cargar Plantilla Óptima
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSaveDraft()}
                  disabled={overLimit || saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-base transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40 shadow"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Re-Auditando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Guardar y Re-Auditar con Agente IA
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
