import { Calendar, CheckCircle2, Clock, FileText, Landmark, ShieldCheck, X } from 'lucide-react';

interface RoadmapModalProps {
  onClose: () => void;
}

export default function RoadmapModal({ onClose }: RoadmapModalProps) {
  const milestones = [
    {
      date: '16/10/2026',
      title: 'Lanzamiento y Bases Iniciales',
      desc: 'Publicación de bases iniciales de la 2da convocatoria regional Arequipa DER 3.0.',
      status: 'completed',
    },
    {
      date: '23/10/2026',
      title: 'Bases Finales y Apertura de Postulaciones',
      desc: 'Apertura en el Sistema en Línea de Postulaciones (Inngenius).',
      status: 'completed',
    },
    {
      date: '12/11/2026 (1:00 p.m.)',
      title: 'Cierre de Envío del Proyecto (Límite Estricto)',
      desc: 'Cierre del formulario de postulación al 100%, incluyendo video pitch y adjuntos PDF obligatorios.',
      status: 'current',
    },
    {
      date: '17/11/2026',
      title: 'Instancia 1: Resultados de Evaluación Legal',
      desc: 'Unidad de Asesoría Legal del Concurso verifica RUC, SUNARP, Formato I y deudas. 3 días hábiles para subsanaciones.',
      status: 'upcoming',
    },
    {
      date: '02/12/2026',
      title: 'Instancia 2: Resultados de Evaluación Externa',
      desc: '2 evaluadores independientes califican de 1 a 5. Corte eliminatorio: mínimo 3.0 en Mérito Innovador.',
      status: 'upcoming',
    },
    {
      date: '15/12/2026',
      title: 'Instancia 3: Comité Técnico de Evaluación',
      desc: 'Evaluación colegiada integral + revisión del Video Pitch de 3 minutos para priorización de proyectos.',
      status: 'upcoming',
    },
    {
      date: '16/12/2026',
      title: 'Publicación Oficial de Proyectos Aprobados',
      desc: 'Publicación en el portal oficial del concurso.',
      status: 'upcoming',
    },
    {
      date: 'Enero 2027',
      title: 'Reunión Previa, Carta Fianza y Firma de Contrato',
      desc: 'Ajuste del Plan Operativo con la entidad convocante, entrega de Carta Fianza por S/ 5,000 a favor de la UCSM y suscripción de contrato RNR.',
      status: 'upcoming',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl border border-accent/40 bg-ink-surface p-6 sm:p-8 shadow-2xl shadow-black/80 max-h-[90vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 hover:bg-ink-raised hover:text-zinc-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-ink-base">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-zinc-100">
              Roadmap Oficial del Concurso Innovación Empresarial
            </h3>
            <p className="text-xs text-accent font-mono">
              Concurso Innovación Empresarial | Código PIEC1AQP-2-P-106-26
            </p>
          </div>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto pr-2 space-y-4">
          {milestones.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-4 rounded-xl border p-4 text-xs ${
                m.status === 'current'
                  ? 'border-accent bg-accent/10 shadow-sm'
                  : m.status === 'completed'
                  ? 'border-emerald-500/30 bg-emerald-950/15'
                  : 'border-ink-border bg-ink-base/60'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {m.status === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : m.status === 'current' ? (
                  <Clock className="h-4 w-4 text-accent animate-pulse" />
                ) : (
                  <div className="h-4 w-4 rounded-full border border-zinc-600 bg-ink-raised" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-zinc-100 text-sm">{m.title}</h4>
                  <span className="font-mono text-[11px] font-bold text-accent shrink-0">
                    {m.date}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-300 leading-relaxed">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer con consideraciones de bases */}
        <div className="mt-6 border-t border-ink-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400 font-mono">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-accent" />
            <span>Carta Fianza S/ 5,000 (Garantía Fiel Cumplimiento)</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Tope RNR: S/ 195,000 (75%)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300"
          >
            Cerrar Roadmap
          </button>
        </div>
      </div>
    </div>
  );
}

