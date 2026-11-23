import { Calendar, FolderOpen, Gauge, Lock, RotateCcw, Sparkles, Ticket } from 'lucide-react';
import type { ApplicationPass } from '@/lib/passGovernance';

interface TopBarProps {
  fundName: string;
  postulationCode: string;
  projectTitle: string;
  applicant: string;
  globalScore: number;
  isEligible: boolean;
  sourcesCount: number;
  pass: ApplicationPass;
  onOpenSources: () => void;
  onOpenPassGovernance: () => void;
  onExportExpediente: () => void;
  onOpenRoadmap: () => void;
  onResetDemo: () => void;
}

export default function TopBar({
  fundName,
  postulationCode,
  projectTitle,
  applicant,
  globalScore,
  isEligible,
  sourcesCount,
  pass,
  onOpenSources,
  onOpenPassGovernance,
  onExportExpediente,
  onOpenRoadmap,
  onResetDemo,
}: TopBarProps) {
  const isCompleted = pass.status === 'COMPLETED';

  return (
    <header className="sticky top-0 z-30 border-b border-ink-border bg-ink-base/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        {/* Identidad del Proyecto */}
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-ink-base shadow-sm">
            <Gauge className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-zinc-100 text-sm sm:text-base truncate">
                {projectTitle}
              </span>
              <span className="rounded bg-accent/20 px-2 py-0.5 text-[10px] font-mono font-bold text-accent border border-accent/30">
                {postulationCode}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 truncate">
              <span className="truncate">{fundName}</span>
              <span className="hidden md:inline text-zinc-600">·</span>
              <span className="hidden md:inline font-mono text-zinc-400">{applicant}</span>
            </div>
          </div>
        </div>

        {/* Acciones & Indicadores */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* Calificación Global Semáforo */}
          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  isEligible ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-red-500 animate-pulse'
                }`}
              />
              <span
                className={`text-[10px] font-bold uppercase tracking-wider font-mono ${
                  isEligible ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {isEligible ? 'Apto Adjudicación' : 'Afilado Requerido'}
              </span>
            </div>
            <p className="font-mono text-lg font-bold text-zinc-100 leading-tight">
              {globalScore.toFixed(1)}
              <span className="text-xs font-normal text-zinc-500"> / 5.0</span>
            </p>
          </div>

          {/* INDICADOR VIVO DE GOBERNANZA: Ticket S/ 600 + dSBT (Paso 1-2) */}
          <button
            type="button"
            onClick={onOpenPassGovernance}
            className="group flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs transition-all hover:bg-amber-500/20 hover:border-amber-400"
            title="Ver estado del Dynamic Soulbound Token (dSBT #042) y control anti-abuso"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-amber-400 group-hover:scale-105 transition-transform">
              <Ticket className="h-3.5 w-3.5" />
            </span>
            <div className="hidden sm:flex flex-col text-left">
              <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-amber-300">
                <span>Pase S/ 600 {pass.tokenFormatted}</span>
                <span className="text-emerald-400">●</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-mono">
                <Lock className="h-2.5 w-2.5 text-zinc-500" />
                <span>RUC {pass.ruc} Vinculado</span>
              </div>
            </div>
          </button>

          {/* BOTÓN CONDICIONAL: FINALIZAR Y EXPORTAR (Score >= 4.0) o ESTADO DE AFILADO */}
          {isEligible ? (
            <button
              type="button"
              onClick={onExportExpediente}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-ink-base shadow-lg shadow-amber-500/20 hover:bg-amber-300 transition-all transform hover:scale-[1.02]"
              title="Cerrar dSBT a COMPLETED y exportar expediente para la plataforma del concurso"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Finalizar y Exportar Expediente</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenRoadmap}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-ink-border bg-ink-surface px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              title="Expediente en formulación (Nota actual < 4.0)"
            >
              <Calendar className="h-3.5 w-3.5 text-accent" />
              <span>Roadmap</span>
            </button>
          )}

          {/* Fuentes */}
          <button
            type="button"
            onClick={onOpenSources}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink-border bg-ink-surface px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-accent hover:text-accent"
            title="Abrir cajón de fuentes y prueba anti-abuso"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Fuentes</span>
            <span className="font-mono text-[11px] text-zinc-400">({sourcesCount})</span>
          </button>

          {/* Reset Demo */}
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center rounded-lg border border-ink-border bg-ink-surface p-2 text-xs text-zinc-400 hover:text-zinc-200 hover:border-zinc-500 transition-colors"
            title="Reiniciar Demo Oficial (PIEC1AQP-2-P-106-26)"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
