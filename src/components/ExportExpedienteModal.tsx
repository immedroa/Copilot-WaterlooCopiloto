import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import {
  certifyExpedienteOnChain,
  computeSha256Hex,
  type ApplicationPass,
} from '@/lib/passGovernance';
import type { Section } from '@/types/workspace';

interface ExportExpedienteModalProps {
  pass: ApplicationPass;
  sections: Section[];
  globalScore: number;
  onClose: () => void;
  onCompleted?: () => void;
}

export default function ExportExpedienteModal({
  pass,
  sections,
  globalScore,
  onClose,
}: ExportExpedienteModalProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [finalHash, setFinalHash] = useState(
    pass.finalHash ?? '0x8f2c3b4a5f019e3d7a1b2c4e6f8a9d0e1b3c5a7f2d4e6b8c0a2e4f6a8b1c3d5',
  );
  const [sealingOnChain, setSealingOnChain] = useState(false);
  const [sealResult, setSealResult] = useState<{
    onChain?: boolean;
    mode?: string;
    txHash: string;
    explorerUrl: string;
    ledger?: number;
  } | null>(null);

  const handleSealOnChain = async () => {
    setSealingOnChain(true);
    try {
      const res = await certifyExpedienteOnChain({
        ruc: pass.ruc,
        ticketId: pass.tokenId,
        documentHash: finalHash,
        score: Math.round(globalScore * 100),
      });
      setSealResult(res);
    } finally {
      setSealingOnChain(false);
    }
  };

  const timestamp = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });

  useEffect(() => {
    const combined = sections.map((s) => `${s.id}:${s.score}:${s.draft}`).join('|');
    void computeSha256Hex(combined).then((h) => setFinalHash(h));
  }, [sections]);

  const buildFullText = () => {
    const header = [
      '========================================================================',
      'EXPEDIENTE OFICIAL DE POSTULACIÓN — CONCURSO INNOVACIÓN EMPRESARIAL',
      'Código Oficial: PIEC1AQP-2-P-106-26 | Proyecto: SuelaTech IA',
      'Entidad Solicitante: MANUFACTURAS Y CALZADO DEL SUR S.A.C. (RUC 20609841237)',
      `Puntaje Global Auditado: ${globalScore.toFixed(1)} / 5.0 (APTO ADJUDICACIÓN)`,
      `Pase dSBT: ${pass.tokenFormatted} (${pass.status}) | SHA-256: ${finalHash}`,
      `Fecha de Cierre: ${timestamp}`,
      '========================================================================\n',
    ].join('\n');

    const body = sections
      .map(
        (s) =>
          `------------------------------------------------------------------------\n${s.name} (${s.weightLabel} · Nota: ${s.score.toFixed(1)}/5.0)\n------------------------------------------------------------------------\n\n${s.draft}\n`,
      )
      .join('\n');

    return `${header}\n${body}`;
  };

  const handleCopySection = (name: string, text: string) => {
    navigator.clipboard.writeText(`=== ${name} ===\n\n${text}`);
    setCopiedSection(name);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleDownloadFullExpediente = () => {
    const blob = new Blob([buildFullText()], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Expediente_Inngenius_PIEC1AQP-2-P-106-26_SuelaTech_IA.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-emerald-500/40 bg-ink-surface p-6 sm:p-8 shadow-2xl shadow-emerald-950/40">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 hover:bg-ink-raised hover:text-zinc-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Encabezado Exitoso */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-mono font-bold text-emerald-300 border border-emerald-500/30">
                Puntaje Global: {globalScore.toFixed(1)} / 5.0 · APTO PARA POSTULAR
              </span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-mono text-emerald-300 border border-emerald-500/30">
                Licencia #{pass.tokenId} ➔ Expediente Sellado
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-zinc-100">
              Expediente Aprobado y Listo para Carga en la Plataforma del Concurso (Inngenius)
            </h2>
            <p className="text-xs text-zinc-400">
              El expediente superó la auditoría de los 5 agentes. El contenido está estructurado para copiar o cargar directamente al formulario oficial del concurso.
            </p>
          </div>
        </div>

        {/* Certificado de Integridad y Respaldo */}
        <div className="mt-5 rounded-xl border border-ink-border bg-ink-base/80 p-4 text-xs font-mono space-y-2">
          <div className="flex items-center justify-between text-zinc-400 border-b border-ink-border/60 pb-2">
            <span>Certificado de Respaldo:</span>
            <span className="text-emerald-400 font-bold">
              Auditoría Concluida y Aprobada por Copiloto Waterloo
            </span>
          </div>
          <div className="flex items-center justify-between text-zinc-400 border-b border-ink-border/60 pb-2">
            <span>RUC / Empresa Titular:</span>
            <span className="text-zinc-200">20609841237 · CALZASUR S.A.C.</span>
          </div>
          <div className="flex items-center justify-between text-zinc-400 border-b border-ink-border/60 pb-2">
            <span>Consultas y Mejoras Utilizadas:</span>
            <span className="text-amber-300">
              {pass.inferencesUsed} / {pass.maxInferences} consultas procesadas
            </span>
          </div>
          <div className="flex items-center justify-between text-zinc-400 border-b border-ink-border/60 pb-2">
            <span>Fecha y Hora de Cierre:</span>
            <span className="text-zinc-200">{timestamp}</span>
          </div>
          <div className="flex flex-col gap-1 pt-1">
            <span className="text-zinc-400">
              Código de Verificación y Respaldo del Expediente (SHA-256):
            </span>
            <div className="rounded bg-ink-surface px-2.5 py-1.5 text-[11px] text-emerald-300 truncate border border-ink-border">
              {finalHash}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-ink-border/60">
            <button
              type="button"
              onClick={handleSealOnChain}
              disabled={sealingOnChain}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-bold text-ink-base hover:bg-cyan-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>
                {sealingOnChain
                  ? 'Anclando hash en Stellar Testnet...'
                  : sealResult?.onChain
                  ? '✓ Sellado On-Chain en Stellar Testnet'
                  : 'Sellar Hash On-Chain (Notario Stellar)'}
              </span>
            </button>
            {sealResult && (
              <div className="text-[11px] font-mono text-cyan-300 flex items-center gap-2">
                <span>
                  {sealResult.onChain
                    ? `Ledger #${sealResult.ledger ?? 'Testnet'} · TX ${sealResult.txHash.slice(0, 10)}...`
                    : `Modo Demo Local · Hash ${sealResult.txHash.slice(0, 10)}...`}
                </span>
                {sealResult.onChain && (
                  <a
                    href={sealResult.explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline hover:text-cyan-200"
                  >
                    <span>Stellar.Expert</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Acciones Rápidas de Descarga */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadFullExpediente}
            className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2.5 text-xs font-semibold text-accent hover:bg-accent/20 transition-colors"
          >
            <FileText className="h-4 w-4" />
            Descargar Expediente Consolidado (.TXT)
          </button>

          <a
            href={`${import.meta.env.BASE_URL}docs/Presupuesto_SuelaTech_IA.csv`}
            download="Presupuesto_SuelaTech_IA_Cuadrado.csv"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Descargar CSV Presupuestal
          </a>
        </div>

        {/* Lista de Secciones para Copiar Bloque por Bloque */}
        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Desglose por Bloques Oficiales (Listo para pegar en el formulario en línea):
          </p>
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-ink-border bg-ink-base/60 p-3.5 hover:border-zinc-500 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-bold text-zinc-100 truncate">{sec.name}</span>
                  <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                    {sec.score.toFixed(1)}/5.0
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-400 line-clamp-1">{sec.diagnosis}</p>
              </div>

              <button
                type="button"
                onClick={() => handleCopySection(sec.name, sec.draft)}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-ink-border bg-ink-raised px-3 py-1.5 text-xs text-zinc-300 hover:text-accent hover:border-accent transition-colors"
                title="Copiar texto de este bloque"
              >
                {copiedSection === sec.name ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedSection === sec.name ? 'Copiado' : 'Copiar Bloque'}</span>
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-ink-raised border border-ink-border px-5 py-2 text-xs font-semibold text-zinc-200 hover:bg-ink-surface transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
