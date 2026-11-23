import { useMemo } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { COPILOT_ADVICE } from '@/lib/copilotAdvice';
import { evaluateSectionLive } from '@/lib/liveEvaluator';
import { STATUS_META, statusFromScore } from '@/lib/scoring';
import type { Section, Source } from '@/types/workspace';

interface SectionCardProps {
  section: Section;
  sources?: Source[];
  onOpen: (section: Section) => void;
}

export default function SectionCard({ section, sources = [], onOpen }: SectionCardProps) {
  const status = statusFromScore(section.score);
  const meta = STATUS_META[status];
  const isReady = status === 'verde';
  const advice = COPILOT_ADVICE[section.id];

  const liveEval = useMemo(
    () => evaluateSectionLive(section, sources),
    [section, sources],
  );

  const canImprove = advice && section.score < advice.projectedScore - 0.1;
  const potentialGain = advice
    ? Math.max(0.1, Math.round((advice.projectedScore - section.score) * 10) / 10)
    : 0;

  const isLockedMasterKey =
    (section.id === 'agente-2-merito' || section.id === 'merito-innovador') &&
    section.score < 3.0;

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border ${meta.border} bg-ink-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/40`}
    >
      <div>
        {/* Encabezado de la tarjeta con estado y score */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${meta.text} ${meta.panel}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${meta.dot} ${
                status === 'rojo' ? 'animate-pulse' : ''
              }`}
            />
            {meta.label}
          </span>
          <div className="flex items-center gap-2">
            {canImprove && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-bold text-accent border border-accent/30">
                <Sparkles className="h-2.5 w-2.5" />+{potentialGain.toFixed(1)} pts
              </span>
            )}
            <p className="font-mono text-2xl font-bold text-zinc-100">
              {section.score.toFixed(1)}
            </p>
          </div>
        </div>

        {/* Advertencia o Confirmación de Llave Maestra */}
        {section.id === 'agente-2-merito' && (
          <div
            className={`mt-3 flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold font-mono ${
              isLockedMasterKey
                ? 'bg-red-950/40 border-red-500/30 text-red-300'
                : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
            }`}
          >
            <KeyRound
              className={`h-3.5 w-3.5 shrink-0 ${
                isLockedMasterKey ? 'text-red-400' : 'text-emerald-400'
              }`}
            />
            <span>
              {isLockedMasterKey
                ? 'Llave Maestra Eliminatoria: BLOQUEADA (< 3.0)'
                : 'Llave Maestra Desbloqueada (≥ 3.0 Aprobado)'}
            </span>
          </div>
        )}

        {/* Título del Agente y Bloques asignados */}
        <h3 className="mt-4 text-base font-semibold text-zinc-100 group-hover:text-accent transition-colors">
          {section.name}
        </h3>
        <p className="mt-1 font-mono text-xs uppercase tracking-wider text-accent/90">
          {section.weightLabel}
        </p>

        {/* Diagnóstico crítico del evaluador */}
        <p className="mt-3.5 line-clamp-3 min-h-[3.5rem] text-xs leading-relaxed text-zinc-400">
          {liveEval.diagnosis}
        </p>

        {/* Barra de cobertura de Subsecciones Oficiales PIEC1AQP-2-P-106-26 */}
        {advice && (
          <div className="mt-4 rounded-xl bg-ink-raised/60 border border-ink-border/60 p-3 text-[11px] font-mono">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">
                Subsecciones ({liveEval.documentedCount}/{liveEval.totalSubsections}):
              </span>
              {liveEval.missingCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                  {liveEval.missingCount} por afilar
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  100% documentado
                </span>
              )}
            </div>
            {/* Barra de progreso visual */}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-base border border-ink-border">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  liveEval.missingCount === 0
                    ? 'bg-emerald-400'
                    : status === 'rojo'
                    ? 'bg-red-400'
                    : 'bg-amber-400'
                }`}
                style={{ width: `${liveEval.completionPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onOpen(section)}
        className={`mt-5 inline-flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          isReady
            ? 'border border-ink-border text-zinc-200 hover:border-accent/60 hover:text-accent bg-ink-raised/50'
            : 'bg-accent text-ink-base hover:bg-amber-300 shadow-sm'
        }`}
      >
        <span className="flex items-center gap-1.5">
          {isReady ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Ver Rúbrica y Subsecciones</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Auditar y Afilar con Agente</span>
            </>
          )}
        </span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
    </article>
  );
}
