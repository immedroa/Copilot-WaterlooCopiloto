import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Loader2,
  Paperclip,
  Plus,
  ShieldAlert,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react';
import type { DocumentId } from '@/components/DocumentViewerModal';
import Drawer from '@/components/Drawer';
import {
  computeSha256Hex,
  verifyDocumentScope,
  type ApplicationPass,
  type ScopeCheckResult,
} from '@/lib/passGovernance';
import type { NewSourceInput, Source, SourceKind } from '@/types/workspace';

interface SourcesDrawerProps {
  sources: Source[];
  pass: ApplicationPass;
  onClose: () => void;
  onAdd: (input: NewSourceInput) => Promise<void>;
  onPreviewDoc?: (docId: DocumentId) => void;
  onScopeViolation?: (attemptedEntity: string, fileName: string) => void;
  onDocumentVerified?: (fileName: string, fileHash: string) => void;
}

const TABS: { kind: SourceKind; label: string; hint: string }[] = [
  {
    kind: 'proyecto',
    label: 'Documentos del proyecto',
    hint: 'Evidencia oficial de Calzasur (RUC 20609841237). Haz clic para previsualizar o arrastra nuevos archivos.',
  },
  {
    kind: 'normativa',
    label: 'Bases y anexos',
    hint: 'Reglas oficiales del concurso Innovación Empresarial.',
  },
];

const QUICK_MANDATORY_ATTACHMENTS = [
  {
    name: 'Calculadora_TRL_SuelaTech.pdf',
    note: 'Subsección C.8.1: Ficha oficial TRL 4 (91.4% mAP@50) a TRL 6 firmada',
    badge: 'Agente 2 · C.8.1',
  },
  {
    name: 'Plan_Metodologico_SuelaTech.pdf',
    note: 'Subsección C.5.1: Esquemas de marcadores ArUco y protocolo en 8 talleres',
    badge: 'Agente 3 · C.5.1',
  },
  {
    name: 'CVs_Equipo_Tecnico_Formatos.pdf',
    note: 'Subsección C.7.1: Formatos II y III suscritos con dedicación >= 50%',
    badge: 'Agente 4 · C.7.1',
  },
  {
    name: 'Formato_I_Firmado.pdf',
    note: 'Subsección E.1.1: Declaración Jurada y chequeo legal firmado por Carlos Mamani',
    badge: 'Agente 1 · E.1.1',
  },
];

function getDocId(name: string): DocumentId | null {
  const lower = name.toLowerCase();
  if (lower.includes('presupuesto') || lower.endsWith('.csv')) return 'presupuesto';
  if (lower.includes('expediente') || lower.includes('tecnico')) return 'expediente';
  if (
    lower.includes('ruc') ||
    lower.includes('declaracion') ||
    lower.includes('sunat') ||
    lower.includes('ficha')
  )
    return 'ficha_ruc';
  return null;
}

export default function SourcesDrawer({
  sources,
  pass,
  onClose,
  onAdd,
  onPreviewDoc,
  onScopeViolation,
  onDocumentVerified,
}: SourcesDrawerProps) {
  const [tab, setTab] = useState<SourceKind>('proyecto');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [verifyingStep, setVerifyingStep] = useState<string | null>(null);
  const [lastVerifiedHash, setLastVerifiedHash] = useState<{
    name: string;
    hash: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Estado para la prueba de candado Anti-Abuso
  const [violationResult, setViolationResult] = useState<ScopeCheckResult | null>(null);

  const activeTab = TABS.find((t) => t.kind === tab) ?? TABS[0];
  const visible = sources.filter((s) => s.kind === tab);
  const trimmedName = name.trim();

  const processIncomingDocument = async (
    docName: string,
    docNote: string,
    rawBuffer?: ArrayBuffer,
  ) => {
    setError(null);
    setViolationResult(null);
    setSubmitting(true);

    try {
      setVerifyingStep('1/3 Calculando código de autenticidad SHA-256 del archivo...');
      const computedHash = await computeSha256Hex(rawBuffer ?? `${docName}-${docNote}`);
      await new Promise((r) => setTimeout(r, 260));

      setVerifyingStep(
        '2/3 Validando pertenencia de la empresa a RUC 20609841237...',
      );
      await new Promise((r) => setTimeout(r, 300));

      const check = verifyDocumentScope(docName, docNote);
      if (!check.allowed) {
        setVerifyingStep(null);
        setViolationResult({
          ...check,
          attemptedScopeHash: computedHash,
        });
        if (onScopeViolation) {
          onScopeViolation(check.attemptedEntity ?? 'Empresa Externa', docName);
        }
        return;
      }

      setVerifyingStep('3/3 Documento validado para Calzasur S.A.C. Indexando en contexto IA...');
      await new Promise((r) => setTimeout(r, 220));

      await onAdd({ kind: tab, name: docName, note: docNote });
      setLastVerifiedHash({ name: docName, hash: computedHash });
      if (onDocumentVerified) {
        onDocumentVerified(docName, computedHash);
      }
      setName('');
      setNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo añadir la fuente.');
    } finally {
      setVerifyingStep(null);
      setSubmitting(false);
    }
  };

  const handleSimulateAbuse = (alienDocName: string, alienNote: string) => {
    void processIncomingDocument(alienDocName, alienNote);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedName) return;
    await processIncomingDocument(
      trimmedName,
      note.trim() || 'Documento técnico verificado para SuelaTech IA (Calzasur SAC)',
    );
  };

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    await processIncomingDocument(
      file.name,
      `Archivo local cargado (${sizeKb} KB) · Auditado por TokenGate dSBT #042`,
      buffer,
    );
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFileChange(file);
    }
  };

  return (
    <Drawer
      title="Bóveda de Documentos Protegida"
      subtitle="Licencia Oficial #042 · Vinculada a Calzasur S.A.C. (RUC 20609841237)"
      widthClass="w-full sm:w-[580px]"
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {/* TABS NAVEGACIÓN */}
        <div
          role="tablist"
          className="grid grid-cols-2 rounded-xl border border-ink-border bg-ink-base p-1"
        >
          {TABS.map((item) => {
            const active = item.kind === tab;
            return (
              <button
                key={item.kind}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setTab(item.kind)}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? 'bg-ink-raised text-accent shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>{activeTab.hint}</span>
          <span className="font-mono text-[11px] text-accent shrink-0 ml-2">
            Licencia: #{pass.tokenId} ({pass.inferencesUsed}/{pass.maxInferences} consultas)
          </span>
        </div>

        {/* PIPELINE DE VERIFICACIÓN EN VIVO */}
        {verifyingStep && (
          <div className="flex items-center gap-3 rounded-xl border border-accent/50 bg-accent/10 p-3.5 text-xs font-mono text-amber-200 animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin text-accent shrink-0" />
            <span>{verifyingStep}</span>
          </div>
        )}

        {/* CONFIRMACIÓN DE HASH SHA-256 VERIFICADO */}
        {lastVerifiedHash && !violationResult && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3.5 text-xs">
            <div className="flex items-center justify-between text-emerald-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Documento validado y autenticado: {lastVerifiedHash.name}</span>
              </span>
              <button
                type="button"
                onClick={() => setLastVerifiedHash(null)}
                className="text-zinc-400 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 font-mono text-[10px] text-zinc-400 truncate">
              SHA-256: {lastVerifiedHash.hash}
            </p>
          </div>
        )}

        {/* ALERTA EN VIVO DE INTERCEPCIÓN ANTI-ABUSO (TOKEN-GATE) */}
        {violationResult && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-red-500 bg-red-950/70 p-4 sm:p-5 shadow-2xl shadow-red-950/80 animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-red-500/20 p-2 text-red-400 border border-red-500/30 shrink-0">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-red-500 px-2 py-0.5 text-[10px] font-mono font-bold text-black uppercase">
                      HTTP 403 · SCOPE_VIOLATION
                    </span>
                    <span className="text-[11px] font-mono text-red-300">
                      Stellar Soroban Testnet (Rust/WASM)
                    </span>
                  </div>
                  <h4 className="mt-1 font-bold text-red-100 text-sm">
                    Intento de Ingesta Bloqueado Criptográficamente
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViolationResult(null)}
                className="rounded-lg p-1 text-red-300 hover:bg-red-900/60 transition-colors"
                title="Cerrar advertencia"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-red-200 bg-black/40 p-3 rounded-xl border border-red-500/30 font-medium">
              {violationResult.message}
            </p>

            <div className="mt-3 space-y-1.5 rounded-xl border border-red-500/20 bg-black/50 p-3 text-[11px] font-mono text-zinc-300">
              <div className="flex justify-between">
                <span className="text-zinc-500">Pase Activo:</span>
                <span className="text-amber-400">
                  {pass.tokenFormatted} (RUC {pass.ruc} · Calzasur)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Entidad Bloqueada:</span>
                <span className="text-red-400 font-semibold">
                  {violationResult.attemptedEntity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Evento On-Chain:</span>
                <span className="text-zinc-300">env.events().publish((&quot;violation&quot;, 42))</span>
              </div>
              {violationResult.attemptedScopeHash && (
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500 shrink-0">SHA-256 Rechazado:</span>
                  <span className="text-zinc-400 truncate">
                    {violationResult.attemptedScopeHash}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[10px] text-red-300/80">
                El middleware TokenGate cortó la llamada a Gemini API y registró el intento en el dSBT.
              </span>
              <button
                type="button"
                onClick={() => setViolationResult(null)}
                className="rounded-lg bg-red-500/20 border border-red-500/40 px-3 py-1 text-xs font-semibold text-red-200 hover:bg-red-500 hover:text-black transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        )}

        {/* LISTA DE DOCUMENTOS OFICIALES */}
        <ul className="flex flex-col gap-2.5">
          {visible.length === 0 && (
            <li className="rounded-xl border border-dashed border-ink-border p-6 text-center text-sm text-zinc-500">
              Aún no hay documentos en esta pestaña.
            </li>
          )}
          {visible.map((source) => {
            const isCsv = source.name.toLowerCase().endsWith('.csv');
            const docId = getDocId(source.name);
            const isPreviewable = Boolean(docId && onPreviewDoc);

            return (
              <li
                key={source.id}
                className={`group flex items-start justify-between gap-3 rounded-xl border border-ink-border bg-ink-base p-3.5 sm:p-4 transition-all hover:border-zinc-500 ${
                  isPreviewable ? 'cursor-pointer hover:bg-ink-surface/80' : ''
                }`}
                onClick={() => {
                  if (docId && onPreviewDoc) {
                    onPreviewDoc(docId);
                  }
                }}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 shrink-0 rounded-lg bg-ink-raised p-2 text-zinc-300">
                    {isCsv || source.name.toLowerCase().endsWith('.xlsx') ? (
                      <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <FileText className="h-4 w-4 text-accent" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100 group-hover:text-accent transition-colors">
                      {source.name}
                    </p>
                    {source.note && (
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{source.note}</p>
                    )}
                  </div>
                </div>

                <div
                  className="shrink-0 flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isPreviewable ? (
                    <button
                      type="button"
                      onClick={() => onPreviewDoc && docId && onPreviewDoc(docId)}
                      className="flex items-center gap-1 rounded-lg bg-accent/15 border border-accent/30 px-2.5 py-1 text-xs font-semibold text-accent hover:bg-accent hover:text-ink-base transition-all"
                      title="Previsualizar en tiempo real"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Ver</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                      <FileCheck2 className="h-3 w-3" /> Anexado
                    </span>
                  )}

                  {isCsv && (
                    <a
                      href={`${import.meta.env.BASE_URL}docs/Presupuesto_SuelaTech_IA.csv`}
                      download="Presupuesto_SuelaTech_IA.csv"
                      className="flex items-center gap-1 rounded-lg bg-ink-raised border border-ink-border p-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                      title="Descargar archivo CSV"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {/* ANEXOS OBLIGATORIOS DEL EXPEDIENTE EN 1 CLIC */}
        {tab === 'proyecto' && (
          <div className="rounded-2xl border border-ink-border bg-ink-base/80 p-4 text-xs">
            <p className="font-semibold text-zinc-200 flex items-center gap-1.5 mb-2">
              <Paperclip className="h-3.5 w-3.5 text-accent" />
              <span>Anexos Obligatorios PIEC1AQP-2-P-106-26 (1-Clic para Generar y Vincular)</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_MANDATORY_ATTACHMENTS.map((att) => {
                const alreadyAdded = sources.some((s) =>
                  s.name.toLowerCase().includes(att.name.toLowerCase().slice(0, 10)),
                );
                return (
                  <button
                    key={att.name}
                    type="button"
                    disabled={alreadyAdded || submitting}
                    onClick={() => processIncomingDocument(att.name, att.note)}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      alreadyAdded
                        ? 'border-emerald-500/30 bg-emerald-950/15 text-emerald-300 cursor-default'
                        : 'border-ink-border bg-ink-surface hover:border-accent text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                      <span className="text-accent font-bold">{att.badge}</span>
                      <span>{alreadyAdded ? '✓ Vinculado' : '+ Anexar'}</span>
                    </div>
                    <p className="mt-1 font-semibold truncate text-xs">{att.name}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CAJA DE PRUEBA DE PROTECCIÓN DE LICENCIA */}
        {tab === 'proyecto' && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs">
            <div className="flex items-center gap-2 text-amber-300 font-semibold mb-1">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>Prueba de Protección de Licencia (Demostración de Bloqueo a RUC Externo)</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Simula el intento de subir un expediente de otra empresa para comprobar cómo el sistema restringe el uso exclusivo a Calzasur S.A.C.:
            </p>

            <div className="mt-3 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleSimulateAbuse(
                    'Agroindustrias_Valle_20601148923.pdf',
                    'Ficha SUNAT y balance de Agroindustrias del Valle S.A.C.',
                  )
                }
                className="flex-1 rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-2 text-left text-xs font-mono text-red-300 hover:bg-red-900/40 hover:border-red-400 transition-colors"
              >
                <div className="font-semibold text-red-200 flex items-center gap-1">
                  <AlertOctagon className="h-3 w-3 text-red-400" />
                  <span>Subir: Agroindustrias_Valle.pdf</span>
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5 truncate">
                  RUC 20601148923 (Empresa Ajena)
                </div>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleSimulateAbuse(
                    'Metalmecanica_Andina_20607731549.pdf',
                    'Memoria técnica de estructuras metálicas de Metalmecánica Andina E.I.R.L.',
                  )
                }
                className="flex-1 rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-2 text-left text-xs font-mono text-red-300 hover:bg-red-900/40 hover:border-red-400 transition-colors"
              >
                <div className="font-semibold text-red-200 flex items-center gap-1">
                  <AlertOctagon className="h-3 w-3 text-red-400" />
                  <span>Subir: Metalmecanica_Andina.pdf</span>
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5 truncate">
                  RUC 20607731549 (Rubro Metalmecánico)
                </div>
              </button>
            </div>
          </div>
        )}

        {/* DROPZONE REAL DE ARCHIVOS + FORMULARIO MANUAL */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${
            isDragging
              ? 'border-accent bg-accent/10'
              : 'border-ink-border bg-ink-base/60 hover:border-zinc-500'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.csv,.xlsx,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileChange(f);
              e.target.value = '';
            }}
          />
          <UploadCloud className="mx-auto h-6 w-6 text-accent" />
          <p className="mt-1.5 text-xs font-semibold text-zinc-200">
            Arrastra un archivo real aquí o{' '}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-accent underline hover:text-amber-300"
            >
              explora tu equipo
            </button>
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            Calcula la huella de autenticidad en el navegador y valida pertenencia al RUC 20609841237
          </p>
        </div>

        {/* FORMULARIO PARA ANEXAR NUEVO DOCUMENTO POR NOMBRE */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-xl border border-ink-border bg-ink-base p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Registrar documento o evidencia adicional
          </p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del documento (ej. Acta_Piloto_Calzasur.pdf o Agroindustrias_Valle.pdf)"
            className="rounded-lg border border-ink-border bg-ink-surface px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-accent focus:outline-none"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota breve explicativa (ej. Pruebas de laboratorio mAP@50)"
            className="rounded-lg border border-ink-border bg-ink-surface px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-accent focus:outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={!trimmedName || submitting}
            className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-ink-base hover:bg-amber-300 disabled:opacity-40 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Validar con Smart Contract y Añadir
          </button>
        </form>
      </div>
    </Drawer>
  );
}
