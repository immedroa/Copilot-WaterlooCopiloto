import { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  FileSearch,
  Info,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  X,
  Zap,
} from 'lucide-react';
import {
  EVALUATOR_WALLET_PUBLIC_KEY,
  fetchOnChainPass,
  getStellarExpertContractUrl,
  RELAYER_PUBLIC_KEY,
  SOROBAN_CONTRACT_ID,
  SOROBAN_RPC_URL,
  verifyExpedienteIntegrityOnChain,
  type ApplicationPass,
  type IntegrityVerificationResult,
  type OnChainPassQueryResult,
} from '@/lib/passGovernance';
import type { Section } from '@/types/workspace';

interface PassGovernanceModalProps {
  pass: ApplicationPass;
  sections?: Section[];
  globalScore: number;
  onClose: () => void;
}

const SOROBAN_RUST_SNIPPET = `#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env,
};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum PassStatus {
    Active,
    Completed,
    Revoked,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PassData {
    pub token_id: u32,
    pub ruc_hash: BytesN<32>,
    pub scope_hash: BytesN<32>,
    pub cycles_used: u32,
    pub max_cycles: u32,
    pub status: PassStatus,
    pub final_doc_hash: Option<BytesN<32>>,
}

#[contract]
pub struct ApplicationPassContract;

#[contractimpl]
impl ApplicationPassContract {
    // Guardia Token-Gated: verifica el RUC antes de autorizar a los 5 agentes IA
    pub fn verify_and_consume(
        env: Env,
        token_id: u32,
        attempted_ruc_hash: BytesN<32>,
    ) -> bool {
        let mut pass: PassData = env
            .storage()
            .persistent()
            .get(&DataKey::Pass(token_id))
            .expect("Pase no existe");

        if pass.status != PassStatus::Active || pass.cycles_used >= pass.max_cycles {
            return false;
        }
        if pass.ruc_hash != attempted_ruc_hash {
            env.events().publish((symbol_short!("violation"), token_id), attempted_ruc_hash);
            return false;
        }
        pass.cycles_used += 1;
        env.storage().persistent().set(&DataKey::Pass(token_id), &pass);
        true
    }
}`;

export default function PassGovernanceModal({
  pass,
  sections = [],
  globalScore,
  onClose,
}: PassGovernanceModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'estado' | 'eventos' | 'contrato' | 'integridad'>('estado');
  const [freighterVerified, setFreighterVerified] = useState(false);
  const [rpcChecking, setRpcChecking] = useState(false);
  const [onChainResult, setOnChainResult] = useState<OnChainPassQueryResult | null>(null);

  const canonicalDefault = useMemo(
    () => sections.map((s) => `${s.id}:${s.score}:${s.draft}`).join('|'),
    [sections],
  );
  const [auditContent, setAuditContent] = useState('');
  const [integrityChecking, setIntegrityChecking] = useState(false);
  const [integrityResult, setIntegrityResult] = useState<IntegrityVerificationResult | null>(null);

  const effectiveAuditText = auditContent || canonicalDefault;

  const handleVerifyIntegrity = async () => {
    setIntegrityChecking(true);
    try {
      const res = await verifyExpedienteIntegrityOnChain({
        ticketId: pass.tokenId,
        canonicalContent: effectiveAuditText,
      });
      setIntegrityResult(res);
    } finally {
      setIntegrityChecking(false);
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleVerifyWithFreighter = async () => {
    setRpcChecking(true);
    try {
      const result = await fetchOnChainPass(pass.tokenId);
      setOnChainResult(result);
      navigator.clipboard.writeText(EVALUATOR_WALLET_PUBLIC_KEY).catch(() => undefined);
      setFreighterVerified(true);
      setTimeout(() => setFreighterVerified(false), 3000);
    } finally {
      setRpcChecking(false);
    }
  };

  const isCompleted = pass.status === 'COMPLETED';
  const inferencePct = Math.min(100, Math.round((pass.inferencesUsed / pass.maxInferences) * 100));
  const activeContractId = (pass.contractAddress && !pass.contractAddress.includes('CBQ7X4'))
    ? pass.contractAddress
    : SOROBAN_CONTRACT_ID;
  const stellarExpertUrl = getStellarExpertContractUrl(activeContractId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-amber-500/40 bg-ink-surface p-6 sm:p-8 shadow-2xl shadow-black/80">
        {/* Botón Cerrar */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 hover:bg-ink-raised hover:text-zinc-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Encabezado del Pase */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shadow-md">
            <Ticket className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-accent/20 px-2.5 py-0.5 text-xs font-mono font-bold text-accent border border-accent/40">
                {pass.tokenFormatted}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono font-bold ${
                  isCompleted
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCompleted ? 'bg-blue-400' : 'bg-emerald-400 animate-pulse'
                  }`}
                />
                {pass.status}
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                Ticket Único: <strong className="text-zinc-200">{pass.ticketPrice}</strong>
              </span>
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-zinc-100">
              Licencia y Certificado de Respaldo de Expediente
            </h2>
            <p className="text-xs text-zinc-400">
              Copiloto Waterloo · Respaldo Criptográfico de Integridad para Calzasur S.A.C.
            </p>
          </div>
        </div>

        {/* Selector de Vistas del Modal */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-xl border border-ink-border bg-ink-base p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveView('estado')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors cursor-pointer ${
              activeView === 'estado'
                ? 'bg-ink-raised text-accent font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Licencia</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('integridad')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors cursor-pointer ${
              activeView === 'integridad'
                ? 'bg-ink-raised text-emerald-300 font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FileSearch className="h-3.5 w-3.5" />
            <span>Notario / Integridad</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('eventos')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors cursor-pointer ${
              activeView === 'eventos'
                ? 'bg-ink-raised text-accent font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Historial ({pass.auditLog.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('contrato')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors cursor-pointer ${
              activeView === 'contrato'
                ? 'bg-ink-raised text-accent font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Certificado Criptográfico</span>
          </button>
        </div>

        {activeView === 'estado' && (
          <>
            {/* Banner Explicativo */}
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200/90 leading-relaxed flex items-start gap-3">
              <Info className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="text-amber-300 font-semibold block mb-0.5">
                  Garantía de Integridad y Respaldo del Expediente:
                </strong>
                Esta licencia certifica que el proyecto fue formulado y auditado con los 5 agentes de evaluación bajo las reglas del concurso. Actúa como un comprobante de entrega inalterable vinculado exclusivamente al RUC 20609841237, acreditando la autenticidad de las cifras y protegiendo a la empresa ante cualquier auditoría.
              </div>
            </div>

            {/* Métricas del Token y Consumo */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-emerald-400" /> Empresa Titular Registrada
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    LICENCIA VINCULADA
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-zinc-100 truncate">{pass.companyName}</p>
                <p className="font-mono text-xs text-accent mt-0.5">RUC: {pass.ruc}</p>
                <p className="text-xs text-zinc-400 mt-1 truncate">Proyecto: {pass.projectTitle}</p>
              </div>

              <div className="rounded-xl border border-ink-border bg-ink-base/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-400" /> Cuota de Consultas y Auditoría
                  </span>
                  <span className="font-mono text-xs font-bold text-zinc-200">
                    {pass.inferencesUsed} / {pass.maxInferences} consultas
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full rounded-full bg-ink-surface overflow-hidden border border-ink-border">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${inferencePct}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{pass.maxInferences - pass.inferencesUsed} consultas disponibles</span>
                  <span className="font-mono text-zinc-300">{inferencePct}% utilizado</span>
                </div>
              </div>
            </div>

            {/* Ficha On-Chain: Hashes y Contrato Stellar Soroban */}
            <div className="mt-4 rounded-xl border border-ink-border bg-ink-base/90 p-4 text-xs font-mono space-y-2.5">
              <div className="flex items-center justify-between border-b border-ink-border/60 pb-2">
                <span className="text-zinc-500">Red Blockchain:</span>
                <span className="text-emerald-300 font-semibold">Stellar Soroban Testnet</span>
              </div>

              <div className="flex items-center justify-between border-b border-ink-border/60 pb-2">
                <span className="text-zinc-500">Soroban RPC Endpoint:</span>
                <span className="text-zinc-300">{SOROBAN_RPC_URL}</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ink-border/60 pb-2">
                <span className="text-zinc-500">Soroban Contract ID:</span>
                <div className="flex items-center gap-2">
                  <span
                    className="text-zinc-300 truncate max-w-[200px] sm:max-w-[260px] font-mono"
                    title={activeContractId}
                  >
                    {activeContractId}
                  </span>
                  <a
                    href={stellarExpertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-300 hover:bg-cyan-500/25 transition-colors shrink-0"
                  >
                    <span>Ver Contrato en Stellar.Expert</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-ink-border/60 pb-2">
                <span className="text-zinc-500">Sector CIIU Vinculado:</span>
                <span className="text-zinc-200">{pass.sectorCiiu}</span>
              </div>

              {/* RUC Hash */}
              <div className="flex flex-col gap-1 border-b border-ink-border/60 pb-2">
                <div className="flex justify-between items-center text-zinc-500">
                  <span>Hash Criptográfico RUC (ruc_hash: BytesN&lt;32&gt;):</span>
                  <span className="text-[10px] text-zinc-400">SHA-256(20609841237)</span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded bg-ink-surface px-2.5 py-1.5 text-[11px] text-zinc-300 border border-ink-border">
                  <span className="truncate">{pass.rucHash}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(pass.rucHash, 'rucHash')}
                    className="shrink-0 text-accent hover:text-amber-300"
                    title="Copiar ruc_hash"
                  >
                    {copiedField === 'rucHash' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Scope Hash */}
              <div className="flex flex-col gap-1 border-b border-ink-border/60 pb-2">
                <div className="flex justify-between items-center text-zinc-500">
                  <span>Hash Semántico de Alcance (scope_hash: BytesN&lt;32&gt;):</span>
                  <span className="text-[10px] text-zinc-400">CIIU 1520 + SuelaTech IA</span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded bg-ink-surface px-2.5 py-1.5 text-[11px] text-zinc-300 border border-ink-border">
                  <span className="truncate">{pass.scopeHash}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(pass.scopeHash, 'scopeHash')}
                    className="shrink-0 text-accent hover:text-amber-300"
                    title="Copiar scope_hash"
                  >
                    {copiedField === 'scopeHash' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-between text-zinc-500 pt-1">
                <span>Vigencia del Pase:</span>
                <span className="text-zinc-300">{pass.expiresAt}</span>
              </div>
            </div>

            {/* Capa de Patrocinio Fee-Payer y Wallet del Evaluador / Freighter */}
            <div className="mt-3 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3.5 text-xs font-mono space-y-2">
              <div className="flex items-center justify-between text-cyan-300 font-semibold border-b border-cyan-500/30 pb-1.5">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-cyan-400" />
                  Capa de Patrocinio (Fee-Payer Relayer) &amp; Wallet Evaluador
                </span>
                <span className="text-[10px] bg-cyan-500/20 px-1.5 py-0.5 rounded text-cyan-200">
                  Stellar Testnet
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
                <span className="text-zinc-400">Cuenta Relayer (Patrocina Gas):</span>
                <span className="text-zinc-200 truncate max-w-[280px]" title={RELAYER_PUBLIC_KEY}>
                  {RELAYER_PUBLIC_KEY}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
                <span className="text-zinc-400">Wallet del Evaluador / Jurado:</span>
                <span className="text-amber-300 truncate max-w-[280px]" title={EVALUATOR_WALLET_PUBLIC_KEY}>
                  {EVALUATOR_WALLET_PUBLIC_KEY}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleVerifyWithFreighter}
                  disabled={rpcChecking}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/30 disabled:opacity-60 transition-all cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-cyan-300" />
                  <span>
                    {rpcChecking
                      ? 'Consultando Soroban Testnet...'
                      : freighterVerified
                      ? '✓ Soroban RPC Consultado + Wallet Copiada'
                      : 'Consultar Soroban RPC en Vivo'}
                  </span>
                </button>

                <a
                  href={`https://stellar.expert/explorer/testnet/account/${EVALUATOR_WALLET_PUBLIC_KEY}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-cyan-300 hover:underline inline-flex items-center gap-1"
                >
                  <span>Ver Wallet en Explorer</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>

              {onChainResult && (
                <div className="mt-2 rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-2.5 py-2 text-[10px] font-mono text-cyan-200">
                  {onChainResult.connected ? (
                    <span>
                      RPC Testnet OK · Ledger #{onChainResult.latestLedger ?? '—'} ·{' '}
                      {onChainResult.found
                        ? onChainResult.mode === 'stellar_asset_contract'
                          ? `SAC Activo (${onChainResult.contractName})`
                          : 'dSBT encontrado en storage'
                        : 'Contrato verificado (sin estado acuñado)'}
                    </span>
                  ) : (
                    <span className="text-red-300">
                      Error RPC: {onChainResult.error || 'No se pudo conectar a Soroban Testnet'}
                    </span>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {activeView === 'eventos' && (
          <div className="mt-4 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-zinc-400">
                Eventos publicados en Stellar Soroban Testnet (<code className="text-amber-300">env.events().publish</code>) para{' '}
                <strong className="text-accent font-mono">{pass.tokenFormatted}</strong>:
              </p>
              <a
                href={stellarExpertUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:underline shrink-0"
              >
                <span>Stellar.Expert</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            {pass.auditLog.map((evt) => {
              const isViolation = evt.eventType === 'SCOPE_VIOLATION';
              const isCompletedEvt = evt.eventType === 'PASS_COMPLETED';
              return (
                <div
                  key={evt.id}
                  className={`rounded-xl border p-3 text-xs font-mono ${
                    isViolation
                      ? 'border-red-500/40 bg-red-950/30 text-red-200'
                      : isCompletedEvt
                      ? 'border-blue-500/40 bg-blue-950/20 text-blue-200'
                      : 'border-ink-border bg-ink-base/80 text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold flex items-center gap-1.5">
                      {isViolation ? (
                        <AlertOctagon className="h-3.5 w-3.5 text-red-400" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      <span>{evt.action}</span>
                    </span>
                    <span className="text-[10px] text-zinc-400">{evt.timestamp}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-300 font-sans">{evt.detail}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500">
                    <span className="truncate max-w-[380px]">Stellar Tx: {evt.txHash}</span>
                    {evt.cycleNumber && (
                      <span className="text-amber-400">Ciclo #{evt.cycleNumber}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeView === 'contrato' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>contracts/application_pass_sbt/src/lib.rs (Rust / Soroban SDK 22.0)</span>
              <button
                type="button"
                onClick={() => copyToClipboard(SOROBAN_RUST_SNIPPET, 'soroban')}
                className="text-accent hover:underline flex items-center gap-1 font-mono"
              >
                <Copy className="h-3 w-3" />
                {copiedField === 'soroban' ? 'Copiado' : 'Copiar contrato Rust'}
              </button>
            </div>
            <pre className="rounded-xl border border-ink-border bg-ink-base p-4 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              {SOROBAN_RUST_SNIPPET}
            </pre>
          </div>
        )}

        {activeView === 'integridad' && (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-xs text-zinc-300 leading-relaxed">
              <strong className="text-emerald-300">Sello Notarial Anti-Alteración:</strong> Al cerrar un
              expediente, Copiloto Waterloo ancla su hash SHA-256 en Stellar Testnet. Si el
              emprendedor modifica el informe después, este verificador detecta la alteración al
              instante comparando contra el ledger inmutable.
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-200">
                  Contenido canónico del expediente a auditar:
                </label>
                {auditContent && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuditContent('');
                      setIntegrityResult(null);
                    }}
                    className="text-[11px] text-cyan-300 hover:underline"
                  >
                    Restaurar original de Copiloto Waterloo
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={effectiveAuditText}
                onChange={(e) => setAuditContent(e.target.value)}
                placeholder="Pega o modifica aquí el contenido del expediente para probar la detección de alteraciones..."
                className="w-full rounded-xl border border-ink-border bg-ink-base p-3 text-[11px] font-mono text-zinc-200 focus:border-emerald-500/60 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Prueba: edita cualquier palabra arriba y vuelve a verificar para comprobar cómo
                Stellar detecta que el informe ya no coincide con el certificado por Copiloto Waterloo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleVerifyIntegrity}
                disabled={integrityChecking || !effectiveAuditText}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-ink-base hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {integrityChecking
                    ? 'Verificando en Stellar Testnet...'
                    : 'Auditar Integridad contra Stellar Testnet'}
                </span>
              </button>
            </div>

            {integrityResult && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  integrityResult.status === 'MATCH'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : integrityResult.status === 'TAMPERED'
                    ? 'border-red-500/50 bg-red-500/10 text-red-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {integrityResult.status === 'MATCH' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-red-400 shrink-0" />
                  )}
                  <span>{integrityResult.message}</span>
                </div>
                <div className="font-mono text-[10px] space-y-0.5 pt-1 text-zinc-300">
                  <div className="truncate">
                    Hash calculado ahora: <span className="text-zinc-100">{integrityResult.currentHash}</span>
                  </div>
                  {integrityResult.anchoredHashPrefix && (
                    <div>
                      Prefijo anclado on-chain (DSBT_{pass.tokenId}):{' '}
                      <span className="text-cyan-300">{integrityResult.anchoredHashPrefix}</span>
                    </div>
                  )}
                  <div>
                    <a
                      href={integrityResult.relayerExplorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                    >
                      <span>Inspeccionar registro en Stellar.Expert</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              Score actual: <strong className="text-zinc-100">{globalScore.toFixed(1)} / 5.0</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              href={stellarExpertUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 transition-colors"
            >
              <span>Ver Contrato en Stellar.Expert</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto rounded-lg bg-ink-raised border border-ink-border px-5 py-2 text-xs font-semibold text-zinc-200 hover:bg-ink-surface transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
