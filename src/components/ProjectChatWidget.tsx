import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  FileSpreadsheet,
  HelpCircle,
  Maximize2,
  Minimize2,
  Send,
  Sparkles,
  Ticket,
  User,
  Zap,
  X,
} from 'lucide-react';
import type { DocumentId } from '@/components/DocumentViewerModal';
import { evaluateSectionLive } from '@/lib/liveEvaluator';
import type { ApplicationPass } from '@/lib/passGovernance';
import { calculateGlobalScore } from '@/lib/scoring';
import type { Section, Source } from '@/types/workspace';

interface Message {
  id: string;
  sender: 'copilot' | 'user';
  text: string;
  timestamp: string;
  suggestedAction?: {
    label: string;
    sectionId?: string;
    docId?: DocumentId;
    fixSectionId?: string;
  };
}

interface ProjectChatWidgetProps {
  sections: Section[];
  sources?: Source[];
  pass?: ApplicationPass;
  onOpenSection: (sectionId: string) => void;
  onOpenDocViewer?: (docId: DocumentId) => void;
  onQuickFixSection?: (sectionId: string) => Promise<void>;
  onConsumeInference?: (action: string, detail: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  '¿Cómo va el estado general del proyecto?',
  '¿Cómo desbloqueamos la Llave Maestra?',
  '¿Qué observaciones hay en el presupuesto?',
  '¿Cómo se protege mi información?',
  '¿Qué documentos faltan por completar?',
];

// Formateador visual limpio para renderizar respuestas sin caracteres crudos ni asteriscos
function renderFriendlyText(text: string) {
  const paragraphs = text.split('\n\n');
  return (
    <div className="space-y-2.5 leading-relaxed text-zinc-200">
      {paragraphs.map((p, pIdx) => {
        const lines = p.split('\n');
        return (
          <div key={pIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              // Procesar negritas **texto**
              const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
              const content = parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return (
                    <strong key={i} className="font-semibold text-white">
                      {part.slice(2, -2)}
                    </strong>
                  );
                }
                // Limpiar tildes invertidas o asteriscos huérfanos
                return <span key={i}>{part.replace(/[`*]/g, '')}</span>;
              });

              // Si es un ítem enumerado (1. , 2. )
              const isNumbered = /^\d+\.\s/.test(trimmed);
              if (isNumbered) {
                const match = trimmed.match(/^(\d+\.)\s*(.*)$/);
                const num = match ? match[1] : '';
                const rest = match ? match[2] : trimmed;
                const restParts = rest.split(/(\*\*[^*]+\*\*)/g);

                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1 text-xs text-zinc-300">
                    <span className="shrink-0 font-bold text-amber-400 font-mono">
                      {num}
                    </span>
                    <span className="flex-1">
                      {restParts.map((rp, rIdx) => {
                        if (rp.startsWith('**') && rp.endsWith('**')) {
                          return (
                            <strong key={rIdx} className="font-semibold text-white">
                              {rp.slice(2, -2)}
                            </strong>
                          );
                        }
                        return <span key={rIdx}>{rp.replace(/[`*]/g, '')}</span>;
                      })}
                    </span>
                  </div>
                );
              }

              return (
                <p key={lIdx} className="text-xs text-zinc-200">
                  {content}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function ProjectChatWidget({
  sections,
  sources = [],
  pass,
  onOpenSection,
  onOpenDocViewer,
  onQuickFixSection,
  onConsumeInference,
  isOpen,
  onClose,
}: ProjectChatWidgetProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'copilot',
      text: '¡Hola! Soy Copiloto Waterloo, tu asesor inteligente para la postulación de SuelaTech IA (Calzasur S.A.C.). Estoy aquí para ayudarte a revisar tu expediente, subsanar observaciones del concurso y asegurar que cumplas todos los requisitos para ganar los S/ 195,000. ¿Qué te gustaría consultar hoy?',
      timestamp: 'Ahora',
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [fixingId, setFixingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scoreSummary = calculateGlobalScore(sections);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized]);

  const generateResponse = (
    query: string,
  ): {
    text: string;
    action?: {
      label: string;
      sectionId?: string;
      docId?: DocumentId;
      fixSectionId?: string;
    };
  } => {
    const q = query.toLowerCase();

    // 1. Consultas sobre Seguridad / Datos / Candado / Blockchain
    if (
      q.includes('blockchain') ||
      q.includes('dsbt') ||
      q.includes('600') ||
      q.includes('ticket') ||
      q.includes('pase') ||
      q.includes('smart contract') ||
      q.includes('candado') ||
      q.includes('seguridad') ||
      q.includes('protege')
    ) {
      return {
        text: `Tu proyecto SuelaTech IA está registrado bajo el ticket oficial #${pass?.tokenId ?? '042'} y vinculado a Calzasur S.A.C. (RUC 20609841237).\n\nEsto garantiza que toda la documentación cargada (Ficha RUC, cotizaciones y memoria técnica) permanezca confidencial y protegida contra plagio o accesos no autorizados. Tienes consultas ilimitadas para optimizar tu expediente.`,
      };
    }

    // 2. Llave Maestra / Mérito Innovador
    if (
      q.includes('llave') ||
      q.includes('maestra') ||
      q.includes('merito') ||
      q.includes('innovador') ||
      q.includes('trl') ||
      q.includes('agente 2')
    ) {
      const sec = sections.find((s) => s.id === 'agente-2-merito');
      const nota = sec ? sec.score : 2.6;
      const isOk = nota >= 3.0;
      return {
        text: isOk
          ? `¡Excelente noticia! La Llave Maestra de tu proyecto está aprobada con una calificación de ${nota.toFixed(1)} sobre 5.0.\n\nEl expediente ya cuenta con el sustento de laboratorio (precisión del 91.4% en corte), la ficha de madurez tecnológica y las cartas de interés de los talleres de calzado de Arequipa. Tu proyecto cumple con creces este filtro eliminatorio.`
          : `Revisé la Llave Maestra de tu proyecto (Mérito Innovador), que representa el 40% de la evaluación. Actualmente tiene una nota de ${nota.toFixed(1)} sobre 5.0, y las bases exigen un mínimo de 3.0 para no ser descalificado.\n\nPara aprobarla con una nota destacada, necesitamos precisar tres puntos:\n1. Sustentar las pruebas de laboratorio con el 91.4% de precisión en corte de cuero.\n2. Incluir el reporte oficial de la Calculadora de Madurez Tecnológica (TRL 4 a TRL 6).\n3. Adjuntar las cartas de interés de los talleres de calzado que validarán la app.\n\n¿Deseas que aplique estas mejoras técnicas ahora mismo para elevar la nota a 4.4?`,
        action: isOk
          ? { label: 'Revisar Mérito Innovador', sectionId: 'agente-2-merito' }
          : {
              label: 'Subsanar Llave Maestra a 4.4',
              fixSectionId: 'agente-2-merito',
            },
      };
    }

    // 3. Presupuesto y Gastos No Elegibles
    if (
      q.includes('presupuesto') ||
      q.includes('csv') ||
      q.includes('gasto') ||
      q.includes('infraccion') ||
      q.includes('rnr') ||
      q.includes('igv') ||
      q.includes('usada') ||
      q.includes('agente 3') ||
      q.includes('observacion')
    ) {
      const sec = sections.find((s) => s.id === 'agente-3-tecnica-presupuesto');
      const nota = sec ? sec.score : 1.8;
      const isOk = nota >= 4.0;
      return {
        text: isOk
          ? `¡Tu presupuesto está 100% en regla y aprobado con ${nota.toFixed(1)} sobre 5.0!\n\nRetiramos la máquina usada, el gasto en equipos quedó en 7.8% (muy por debajo del tope de 25%) y reasignamos el IGV y la publicidad a ensayos en el CITEccal. La formulación financiera cumple estrictamente con el Anexo 3 de las bases.`
          : `Estuve revisando el presupuesto de tu proyecto y detecté tres observaciones que descalificarían la postulación según las bases del concurso (Anexo 3):\n\n1. Maquinaria de segunda mano: Se incluyó una troqueladora usada por S/ 38,000, pero el Estado prohíbe financiar bienes usados.\n2. Límite en equipos: La compra de maquinaria suma 28.7% del fondo, superando el tope máximo de 25%.\n3. Gastos no permitidos: El IGV y la pauta publicitaria en redes no pueden cargarse al subsidio; deben asumirse con fondos propios de la empresa.\n\nPuedo reasignar automáticamente estas partidas hacia pruebas técnicas en laboratorio y dejar tu presupuesto en 4.6 puntos. ¿Quieres que lo aplique?`,
        action: isOk
          ? { label: 'Ver Presupuesto Saneado', docId: 'presupuesto' }
          : {
              label: 'Aplicar Saneamiento al Presupuesto',
              fixSectionId: 'agente-3-tecnica-presupuesto',
            },
      };
    }

    // 4. Subsecciones y Documentos faltantes
    if (
      q.includes('documento') ||
      q.includes('fuente') ||
      q.includes('anexo') ||
      q.includes('subseccion') ||
      q.includes('falta')
    ) {
      const evals = sections.map((s) => ({
        sec: s,
        ev: evaluateSectionLive(s, sources),
      }));
      const totalSub = evals.reduce((a, b) => a + b.ev.totalSubsections, 0);
      const docSub = evals.reduce((a, b) => a + b.ev.documentedCount, 0);
      const pct = Math.round((docSub / Math.max(1, totalSub)) * 100);

      return {
        text: `Tu expediente cuenta con un ${pct}% de avance formal (${docSub} de ${totalSub} puntos completados) y tienes ${sources.length} documentos oficiales cargados en la bóveda.\n\nPara completar el 100%, lo más importante es afilar la justificación técnica de la Llave Maestra y corregir las partidas observadas del presupuesto. Con eso tu postulación estará lista para envío.`,
        action: { label: 'Revisar Bloques por Afilar', sectionId: 'agente-2-merito' },
      };
    }

    // 5. Estado General / Puntos Álgidos
    const redSections = sections.filter((s) => s.score < 3.0);

    return {
      text: scoreSummary.isEligible
        ? `¡Tu proyecto tiene una calificación destacada de ${scoreSummary.score.toFixed(1)} sobre 5.0! Todos los criterios superaron el mínimo de 4.0 exigido por el concurso, por lo que tu postulación califica para adjudicarse los S/ 195,000. Puedes exportar el expediente cuando lo desees.`
        : `Tu postulación tiene actualmente una nota estimada de ${scoreSummary.score.toFixed(1)} sobre 5.0. El concurso exige un mínimo de 4.0 para adjudicar el fondo.\n\nDetectamos 2 observaciones que requieren atención urgente en la Llave Maestra y el Presupuesto, además de afinamientos en el pitch y modelo de negocio.\n\nPuedes pulsar en "Corregir Automáticamente (Demo)" en tu panel para ver el caso resuelto de demostración, o revisar cada sección individualmente para validar y ajustar las sugerencias.`,
      action:
        redSections.length > 0
          ? {
              label: `Revisar ${redSections[0].name.replace(/^Agente \d+:\s*/, '')}`,
              sectionId: redSections[0].id,
            }
          : undefined,
    };
  };

  const handleSend = (customQuery?: string) => {
    const trimmed = (customQuery ?? input).trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customQuery) setInput('');
    setIsTyping(true);

    if (onConsumeInference) {
      onConsumeInference(
        'Consulta Chat Copiloto Asesor',
        `Pregunta procesada: "${trimmed.slice(0, 48)}..."`,
      );
    }

    setTimeout(() => {
      const response = generateResponse(trimmed);
      const copilotMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'copilot',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: response.action,
      };
      setMessages((prev) => [...prev, copilotMsg]);
      setIsTyping(false);
    }, 450);
  };

  const handleExecuteAction = async (act: NonNullable<Message['suggestedAction']>) => {
    if (act.fixSectionId && onQuickFixSection) {
      setFixingId(act.fixSectionId);
      await onQuickFixSection(act.fixSectionId);
      setFixingId(null);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'copilot',
          text: '¡Bloque subsanado con éxito! Integramos la evidencia técnica y normativa en el expediente y tu calificación ya se actualizó en el panel principal.',
          timestamp: 'Ahora',
        },
      ]);
      return;
    }
    if (act.docId && onOpenDocViewer) {
      onOpenDocViewer(act.docId);
      return;
    }
    if (act.sectionId) {
      onOpenSection(act.sectionId);
    }
  };

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Chat del Copiloto Asesor"
      className={`fixed bottom-24 right-4 sm:right-6 z-50 flex flex-col rounded-2xl border border-accent/40 bg-ink-surface shadow-2xl shadow-black/95 backdrop-blur-xl transition-all duration-200 ${
        isMinimized
          ? 'h-14 w-80'
          : 'h-[570px] max-h-[calc(100vh-140px)] w-[92vw] sm:w-[450px] max-w-[95vw]'
      }`}
    >
      {/* Cabecera del Chat */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-[#0d0f17] px-4 py-3 rounded-t-2xl">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-zinc-950 font-bold shrink-0 shadow-sm">
            <Bot className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-zinc-100 truncate flex items-center gap-1.5">
              <span>Copiloto Waterloo · Asesor IA</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-medium text-emerald-300 border border-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                En línea
              </span>
            </h4>
            <p className="text-[10px] text-zinc-400 truncate">
              SuelaTech IA · Calzasur S.A.C.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
            title={isMinimized ? 'Expandir' : 'Minimizar'}
          >
            {isMinimized ? (
              <Maximize2 className="h-3.5 w-3.5" />
            ) : (
              <Minimize2 className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/20 hover:text-red-400 transition-colors cursor-pointer"
            title="Cerrar chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Área de Mensajes */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'copilot' && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-400 border border-amber-400/30 mt-0.5">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] rounded-2xl p-3.5 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-amber-400 text-zinc-950 font-medium rounded-tr-sm shadow-sm'
                      : 'bg-[#151822] text-zinc-200 border border-zinc-800/80 rounded-tl-sm shadow-md'
                  }`}
                >
                  {m.sender === 'user' ? (
                    <p className="text-xs font-medium">{m.text}</p>
                  ) : (
                    renderFriendlyText(m.text)
                  )}

                  {m.suggestedAction && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-800">
                      <button
                        type="button"
                        disabled={Boolean(fixingId)}
                        onClick={() => m.suggestedAction && handleExecuteAction(m.suggestedAction)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/20 border border-amber-400/40 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400 hover:text-zinc-950 transition-colors cursor-pointer"
                      >
                        <Zap className="h-3 w-3" />
                        <span>
                          {fixingId === m.suggestedAction.fixSectionId
                            ? 'Aplicando mejora...'
                            : `${m.suggestedAction.label} →`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {m.sender === 'user' && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 mt-0.5 border border-zinc-700">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-zinc-400 text-xs italic">
                <Bot className="h-3.5 w-3.5 text-amber-400 animate-spin" />
                <span>El asesor está preparando su respuesta...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Preguntas Frecuentes Rápidas (1-Clic envía directamente) */}
          <div className="border-t border-ink-border/60 bg-ink-base/50 p-2.5">
            <p className="text-[10px] font-semibold text-zinc-400 mb-1.5 flex items-center gap-1">
              <HelpCircle className="h-3 w-3 text-accent" />
              <span>Haz clic para consultar en vivo:</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="rounded-lg bg-ink-raised border border-ink-border/80 px-2 py-1 text-[10px] text-zinc-300 hover:text-accent hover:border-accent/40 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input y Botón Enviar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-ink-border bg-ink-base p-3 rounded-b-2xl"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregúntale al Copiloto sobre TRL, presupuesto o dSBT..."
              className="flex-1 rounded-xl border border-ink-border bg-ink-surface px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-xl bg-accent p-2 text-ink-base hover:bg-amber-300 disabled:opacity-40 transition-colors"
              title="Enviar consulta"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      )}
    </aside>
  );
}
