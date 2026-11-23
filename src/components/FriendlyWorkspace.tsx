import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HelpCircle,
  Lightbulb,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import type { DocumentId } from '@/components/DocumentViewerModal';
import { evaluateSectionLive } from '@/lib/liveEvaluator';
import type { ApplicationPass } from '@/lib/passGovernance';
import type { Section, Source } from '@/types/workspace';

interface FriendlyWorkspaceProps {
  sections: Section[];
  sources: Source[];
  pass: ApplicationPass;
  globalScore: number;
  isEligible: boolean;
  onOpenSection: (section: Section) => void;
  onOpenSources: () => void;
  onOpenPassGovernance: () => void;
  onPreviewDoc: (docId: DocumentId) => void;
  onExportExpediente: () => void;
  onOptimizeAll: () => Promise<void>;
  onResetDemo: () => Promise<void>;
  onOpenChat: () => void;
  onBackToJourney?: () => void;
}

// Mapeo a lenguaje humano y amigable para el emprendedor
const FRIENDLY_SECTION_META: Record<
  string,
  {
    simpleTitle: string;
    question: string;
    icon: typeof Lightbulb;
    criticalWarning?: string;
  }
> = {
  'agente-1-legal': {
    simpleTitle: '1. Requisitos Legales y SUNAT',
    question: '¿Tu empresa califica formalmente para postular?',
    icon: Building2,
  },
  'agente-2-merito': {
    simpleTitle: '2. Innovación Tecnológica (Llave Maestra)',
    question: '¿Tu producto tiene mérito innovador real frente al mercado?',
    icon: Lightbulb,
    criticalWarning: 'Si desapruebas aquí, el Estado descalifica todo el proyecto automáticamente.',
  },
  'agente-3-tecnica-presupuesto': {
    simpleTitle: '3. Presupuesto y Gastos (Anexo 3)',
    question: '¿En qué se invertirán exactamente los S/ 195,000 del fondo?',
    icon: FileSpreadsheet,
    criticalWarning: 'Hay partidas prohibidas por las bases que debes retirar.',
  },
  'agente-4-mercado-equipo': {
    simpleTitle: '4. Modelo de Negocio y Equipo',
    question: '¿Cómo venderás tu solución y quiénes integran tu equipo?',
    icon: TrendingUp,
  },
  'agente-5-verde-pitch': {
    simpleTitle: '5. Video Pitch (3 min) e Impacto Verde',
    question: '¿Cómo presentarás tu proyecto al comité evaluador?',
    icon: Clock,
  },
};

export default function FriendlyWorkspace({
  sections,
  sources,
  pass,
  globalScore,
  isEligible,
  onOpenSection,
  onOpenSources,
  onOpenPassGovernance,
  onPreviewDoc,
  onExportExpediente,
  onOptimizeAll,
  onResetDemo,
  onOpenChat,
  onBackToJourney,
}: FriendlyWorkspaceProps) {
  const [optimizing, setOptimizing] = useState(false);
  const [showBlockchainPill, setShowBlockchainPill] = useState(false);

  // Conteo simple de estado para el emprendedor
  const readyCount = sections.filter((s) => s.score >= 4.0).length;
  const criticalCount = sections.filter((s) => s.score < 3.0).length;
  const inProgressCount = sections.length - readyCount - criticalCount;

  const handleQuickOptimize = async () => {
    setOptimizing(true);
    await onOptimizeAll();
    setOptimizing(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0d12] text-zinc-100 pb-24 font-sans selection:bg-amber-500/30">
      {/* 1. TOP BAR LIMPIA Y HUMANA */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#0b0d12]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3.5">
          {/* Identidad simple del proyecto */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950 font-bold shadow-md shadow-amber-400/20">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm sm:text-base">
                  Copiloto Waterloo
                </span>
                <span className="text-zinc-500 text-xs hidden sm:inline">·</span>
                <span className="text-xs text-amber-400/90 font-medium hidden sm:inline">
                  SuelaTech IA (Calzasur S.A.C.)
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Fondo Concursable · Hasta S/ 195,000 no reembolsables
              </p>
            </div>
          </div>

          {/* Acciones principales y certificación */}
          <div className="flex items-center gap-2.5">
            {/* Revisar Onboarding / Customer Journey */}
            {onBackToJourney && (
              <button
                type="button"
                onClick={onBackToJourney}
                className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 hover:bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                title="Volver a ver el Customer Journey inicial (Registro, Cuestionario, Documentos)"
              >
                <span>Ver Journey</span>
              </button>
            )}

            {/* Licencia Empresarial Verificada */}
            <button
              type="button"
              onClick={onOpenPassGovernance}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-300 hover:border-zinc-700 transition-colors cursor-pointer"
              title="Ver licencia empresarial y certificado de respaldo del expediente (RUC 20609841237)"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono text-[11px]">Licencia Activa #{pass.tokenId}</span>
            </button>

            {/* Documentos */}
            <button
              type="button"
              onClick={onOpenSources}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
              title="Abrir documentos subidos"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Documentos ({sources.length})</span>
            </button>

            {/* Recargar / Restablecer Puntaje en la misma página */}
            <button
              type="button"
              onClick={onResetDemo}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-amber-400 hover:border-zinc-700 transition-colors cursor-pointer"
              title="Restablecer puntaje al estado inicial (2.8 pts) sin salir de esta página"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-8">
        {/* 2. TARJETA PRINCIPAL: EL "DIAGNÓSTICO EJECUTIVO" AMIGABLE */}
        <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-[#14161f] to-[#0f1117] p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    isEligible
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isEligible ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
                    }`}
                  />
                  {isEligible ? 'Expediente Listo para Enviar' : 'Atención Requerida antes de Postular'}
                </span>
                <span className="text-xs text-zinc-400 font-medium">
                  Concurso Innovación Empresarial
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {isEligible
                  ? '¡Excelente! Tu postulación cumple los requisitos para ganar los S/ 195,000.'
                  : 'Detectamos 2 observaciones críticas que descalificarían tu proyecto.'}
              </h1>

              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {isEligible
                  ? 'Todos los criterios de evaluación superaron el umbral mínimo de 4.0 / 5.0. Puedes descargar el expediente oficial o copiarlo para la plataforma Inngenius.'
                  : 'El comité evaluador rechaza el 82% de proyectos en el filtro de mérito innovador y presupuesto. Puedes revisar y validar cada bloque o aplicar la corrección automática de demostración.'}
              </p>

              {/* Mini resumen en lenguaje natural */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {readyCount} sección lista
                </span>
                {criticalCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-red-400">
                    <AlertTriangle className="h-4 w-4" />
                    {criticalCount} observaciones urgentes
                  </span>
                )}
                {inProgressCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-amber-300">
                    <Clock className="h-4 w-4" />
                    {inProgressCount} por afilar
                  </span>
                )}
              </div>
            </div>

            {/* Puntuación y Botón de Acción Principal */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5">
              <div>
                <p className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                  Nota Global Estimada
                </p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span
                    className={`text-4xl font-extrabold font-mono ${
                      isEligible ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {globalScore.toFixed(1)}
                  </span>
                  <span className="text-sm font-mono text-zinc-500">/ 5.0</span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Mínimo para calificar: <strong className="text-zinc-200">4.0 pts</strong>
                </p>
              </div>

              <div className="w-full sm:w-auto">
                {isEligible ? (
                  <button
                    type="button"
                    onClick={onExportExpediente}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-5 py-3 text-xs font-bold transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Exportar Expediente Final</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={optimizing}
                    onClick={handleQuickOptimize}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 px-5 py-3 text-xs font-bold transition-all shadow-lg shadow-amber-400/20 cursor-pointer"
                    title="Aplicar las correcciones sugeridas del caso de estudio (Modo demostrativo)"
                  >
                    {optimizing ? (
                      <>
                        <Sparkles className="h-4 w-4 animate-spin" />
                        <span>Aplicando correcciones...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Corregir Automáticamente (Demo)</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3. LISTA LIMPIA DE LOS 5 PUNTOS CLAVE DEL PROYECTO (SIN JERGA TÉCNICA) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">
                Los 5 Puntos Clave de tu Expediente
              </h2>
              <p className="text-xs text-zinc-400">
                Haz clic en cualquier sección para ver qué falta y resolverlo con ayuda del agente evaluador.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {sections.map((section) => {
              const friendly = FRIENDLY_SECTION_META[section.id] || {
                simpleTitle: section.name,
                question: 'Revisa y afina este bloque de postulación',
                icon: Lightbulb,
              };
              const IconComp = friendly.icon;
              const isReady = section.score >= 4.0;
              const isCritical = section.score < 3.0;

              return (
                <div
                  key={section.id}
                  onClick={() => onOpenSection(section)}
                  className={`group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-5 transition-all cursor-pointer ${
                    isCritical
                      ? 'border-red-500/30 bg-[#161214] hover:border-red-500/60'
                      : isReady
                      ? 'border-emerald-500/30 bg-[#101513] hover:border-emerald-500/60'
                      : 'border-zinc-800 bg-[#12141a] hover:border-zinc-700'
                  }`}
                >
                  {/* Lado izquierdo: Ícono + Títulos simples */}
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                        isCritical
                          ? 'border-red-500/30 bg-red-500/10 text-red-400'
                          : isReady
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      <IconComp className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors truncate">
                          {friendly.simpleTitle}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isCritical
                              ? 'bg-red-500/20 text-red-300'
                              : isReady
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {isCritical
                            ? 'Observación Crítica'
                            : isReady
                            ? 'Aprobado ✅'
                            : 'Requiere Afilar'}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400">
                        {friendly.question}
                      </p>

                      {/* Alerta humana si es crítico */}
                      {friendly.criticalWarning && !isReady && (
                        <p className="text-[11px] text-red-300 font-medium flex items-center gap-1.5 pt-0.5">
                          <AlertTriangle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                          <span>{friendly.criticalWarning}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Lado derecho: Puntaje y botón amigable */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
                        Calificación
                      </p>
                      <p
                        className={`text-lg font-bold font-mono ${
                          isReady
                            ? 'text-emerald-400'
                            : isCritical
                            ? 'text-red-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {section.score.toFixed(1)}{' '}
                        <span className="text-xs text-zinc-500 font-normal">/ 5.0</span>
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700/80 bg-zinc-800/80 group-hover:bg-amber-400 group-hover:text-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition-all">
                      <span>{isReady ? 'Ver Detalles' : 'Revisar y Corregir'}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. ACCESOS RÁPIDOS A DOCUMENTOS CLAVE (SIN ESTORBAR) */}
        <section className="rounded-2xl border border-zinc-800 bg-[#12141a] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Archivos del Expediente
              </h3>
              <p className="text-xs text-zinc-400">
                Puedes consultar los documentos oficiales que sustentan tu postulación en cualquier momento.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSources}
              className="text-xs text-amber-400 hover:text-amber-300 font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Ver todos los archivos</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <button
              type="button"
              onClick={() => onPreviewDoc('presupuesto')}
              className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/80 hover:bg-zinc-800 p-3 text-left transition-colors cursor-pointer"
            >
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                <FileSpreadsheet className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-zinc-200 truncate">Presupuesto CSV</p>
                <p className="text-[11px] text-zinc-500">12 partidas de gasto</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onPreviewDoc('expediente')}
              className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/80 hover:bg-zinc-800 p-3 text-left transition-colors cursor-pointer"
            >
              <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-zinc-200 truncate">Expediente Técnico</p>
                <p className="text-[11px] text-zinc-500">Memoria descriptiva</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onPreviewDoc('ficha_ruc')}
              className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/80 hover:bg-zinc-800 p-3 text-left transition-colors cursor-pointer"
            >
              <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-zinc-200 truncate">Ficha RUC (SUNAT)</p>
                <p className="text-[11px] text-zinc-500">Calzasur S.A.C.</p>
              </div>
            </button>
          </div>
        </section>
      </main>

      {/* 5. BOTÓN FLOTANTE DISCRETO: COPILOTO ASESOR EN LA ESQUINA INFERIOR */}
      <button
        type="button"
        onClick={onOpenChat}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 px-4 py-3 text-xs font-bold shadow-2xl shadow-black/80 transition-all transform hover:scale-105 cursor-pointer"
        title="Consultar al Asesor IA de Postulación"
      >
        <div className="relative">
          <Bot className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
          </span>
        </div>
        <span>Asesor IA</span>
      </button>
    </div>
  );
}
