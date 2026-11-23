import { useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  Ban,
  BarChart3,
  Bot,
  CheckCircle2,
  Coins,
  Cpu,
  Download,
  ExternalLink,
  FileCheck2,
  KeyRound,
  Lock,
  Plus,
  PlusCircle,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrendingUp,
  Unlock,
  Users,
  Zap,
} from 'lucide-react';
import { evaluateSectionLive } from '@/lib/liveEvaluator';
import {
  computeSha256Hex,
  dispatchSorobanCallBackground,
  generateShortTxHash,
  getStellarExpertContractUrl,
  SOROBAN_CONTRACT_ID,
  type ApplicationPass,
  type PassStatus,
} from '@/lib/passGovernance';
import type { Section, Source } from '@/types/workspace';

interface AdminDashboardProps {
  pass: ApplicationPass;
  sections: Section[];
  sources: Source[];
  globalScore: number;
  isEligible: boolean;
  onUpdatePass: (updater: (prev: ApplicationPass) => ApplicationPass) => void;
  onOptimizeAllSections: () => Promise<void>;
  onResetDemo: () => Promise<void>;
  onBackToWorkspace: () => void;
}

interface CohortPassRecord {
  tokenId: number;
  tokenFormatted: string;
  companyName: string;
  ruc: string;
  projectTitle: string;
  sectorCiiu: string;
  status: PassStatus;
  score: number;
  inferencesUsed: number;
  maxInferences: number;
  ticketPriceNum: number;
  violationsBlocked: number;
  mintedAt: string;
  rucHash: string;
  isCurrentSession?: boolean;
}

const INITIAL_COHORT_RECORDS: CohortPassRecord[] = [
  {
    tokenId: 41,
    tokenFormatted: 'dSBT #041',
    companyName: 'TEXTILES Y FIBRAS DEL SUR S.A.C.',
    ruc: '20604519832',
    projectTitle: 'AlpacaSense IoT: Clasificación Óptica de Fibra',
    sectorCiiu: 'CIIU 1311 - Preparación e hilatura de fibras textiles',
    status: 'COMPLETED',
    score: 4.5,
    inferencesUsed: 94,
    maxInferences: 150,
    ticketPriceNum: 600,
    violationsBlocked: 0,
    mintedAt: '12/11/2026',
    rucHash: '0x8a12c4f9b03e7d1a5c6b8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b',
  },
  {
    tokenId: 40,
    tokenFormatted: 'dSBT #040',
    companyName: 'AGROBIOTECH CHILI S.R.L.',
    ruc: '20559182304',
    projectTitle: 'BioFerti AQP: Biorreactor Modular para Orégano',
    sectorCiiu: 'CIIU 2012 - Fabricación de abonos y compuestos de nitrógeno',
    status: 'ACTIVE',
    score: 3.7,
    inferencesUsed: 63,
    maxInferences: 150,
    ticketPriceNum: 600,
    violationsBlocked: 0,
    mintedAt: '11/11/2026',
    rucHash: '0x2c91e7a4d8b3f501c2e4a6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f6a8c0e2b4d6f8',
  },
  {
    tokenId: 39,
    tokenFormatted: 'dSBT #039',
    companyName: 'ASESORÍA Y PROYECTOS MÚLTIPLES SUR E.I.R.L.',
    ruc: '20608823411',
    projectTitle: 'Intento de Reuso Multi-Empresa (Bloqueado)',
    sectorCiiu: 'CIIU 7020 - Consultoría de gestión',
    status: 'REVOKED',
    score: 2.1,
    inferencesUsed: 41,
    maxInferences: 150,
    ticketPriceNum: 600,
    violationsBlocked: 4,
    mintedAt: '10/11/2026',
    rucHash: '0x7f04b2d9e1c3a5f7b9d1e3c5a7f9b1d3e5c7a9f1b3d5e7c9a1f3b5d7e9c1a3f5',
  },
  {
    tokenId: 38,
    tokenFormatted: 'dSBT #038',
    companyName: 'FACTORÍA Y EQUIPOS MINEROS AQP S.A.C.',
    ruc: '20603310984',
    projectTitle: 'HydroFilter AI: Telemetría de Relaves en Línea',
    sectorCiiu: 'CIIU 2824 - Maquinaria para explotación de minas',
    status: 'COMPLETED',
    score: 4.7,
    inferencesUsed: 118,
    maxInferences: 150,
    ticketPriceNum: 600,
    violationsBlocked: 1,
    mintedAt: '08/11/2026',
    rucHash: '0x5e31a9c7d2b4f6e8a0c2d4f6b8a0c2e4d6f8b0a2c4e6d8f0b2a4c6e8d0f2a4b6',
  },
];

type AdminTab = 'pases' | 'seguridad' | 'agentes' | 'acuñar';

export default function AdminDashboard({
  pass,
  sections,
  sources,
  globalScore,
  isEligible,
  onUpdatePass,
  onOptimizeAllSections,
  onResetDemo,
  onBackToWorkspace,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('pases');
  const [cohort, setCohort] = useState<CohortPassRecord[]>(INITIAL_COHORT_RECORDS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PassStatus>('ALL');
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // Estado del formulario para acuñar un nuevo pase dSBT (Ticket S/ 600)
  const [newCompany, setNewCompany] = useState('');
  const [newRuc, setNewRuc] = useState('');
  const [newProject, setNewProject] = useState('');
  const [newCiiu, setNewCiiu] = useState('CIIU 1030 - Procesamiento agroindustrial');
  const [newMaxInf, setNewMaxInf] = useState(150);
  const [minting, setMinting] = useState(false);

  const triggerToast = (msg: string) => {
    setAdminToast(msg);
    setTimeout(() => {
      setAdminToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // Combinar la sesión activa (#042 Calzasur) con el resto de la cohorte en tiempo real
  const currentSessionViolations = useMemo(
    () => pass.auditLog.filter((e) => e.eventType === 'SCOPE_VIOLATION').length,
    [pass.auditLog],
  );

  const allPasses: CohortPassRecord[] = useMemo(() => {
    const livePassRecord: CohortPassRecord = {
      tokenId: pass.tokenId,
      tokenFormatted: pass.tokenFormatted,
      companyName: pass.companyName,
      ruc: pass.ruc,
      projectTitle: pass.projectTitle,
      sectorCiiu: pass.sectorCiiu,
      status: pass.status,
      score: globalScore,
      inferencesUsed: pass.inferencesUsed,
      maxInferences: pass.maxInferences,
      ticketPriceNum: 600,
      violationsBlocked: currentSessionViolations,
      mintedAt: '14/11/2026 (Sesión Activa)',
      rucHash: pass.rucHash,
      isCurrentSession: true,
    };
    return [livePassRecord, ...cohort];
  }, [pass, globalScore, currentSessionViolations, cohort]);

  const filteredPasses = useMemo(() => {
    return allPasses.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        p.companyName.toLowerCase().includes(q) ||
        p.ruc.includes(q) ||
        p.projectTitle.toLowerCase().includes(q) ||
        p.tokenFormatted.toLowerCase().includes(q)
      );
    });
  }, [allPasses, statusFilter, searchTerm]);

  // Métricas financieras y operativas de Waterloo Ventures SaaS
  const kpis = useMemo(() => {
    const totalTickets = allPasses.length;
    const totalRevenuePen = allPasses.reduce((sum, p) => sum + p.ticketPriceNum, 0);
    const totalInferences = allPasses.reduce((sum, p) => sum + p.inferencesUsed, 0);
    // Costo estimado por ciclo de inferencia Gemini Dual-Context: S/ 0.32 PEN
    const totalAiCostPen = Math.round(totalInferences * 0.32 * 100) / 100;
    const grossMarginPct =
      totalRevenuePen > 0
        ? Math.round(((totalRevenuePen - totalAiCostPen) / totalRevenuePen) * 1000) / 10
        : 0;
    const totalViolationsBlocked = allPasses.reduce((sum, p) => sum + p.violationsBlocked, 0);
    // Cada intento de reciclaje de ticket bloqueado protege S/ 600 de ingreso no canibalizado
    const revenueProtectedPen = totalViolationsBlocked * 600;

    return {
      totalTickets,
      totalRevenuePen,
      totalInferences,
      totalAiCostPen,
      grossMarginPct,
      totalViolationsBlocked,
      revenueProtectedPen,
    };
  }, [allPasses]);

  // Acciones de Gobernanza Relayer sobre un Pase en Stellar Soroban Testnet
  const handleAddInferences = (tokenId: number, extra: number) => {
    void dispatchSorobanCallBackground('add_cycles', `token_id:${tokenId},extra:${extra}`);
    if (tokenId === pass.tokenId) {
      onUpdatePass((prev) => ({
        ...prev,
        maxInferences: prev.maxInferences + extra,
        auditLog: [
          {
            id: `adm-topup-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('es-PE', { hour12: false }),
            eventType: 'INFERENCE_AUTH',
            action: `SorobanRelayer: add_cycles(token_id: 42, extra: ${extra})`,
            detail: `Persistent Storage actualizado en Stellar Soroban Testnet a ${prev.maxInferences + extra} ciclos`,
            txHash: generateShortTxHash('add_cycles'),
          },
          ...prev.auditLog,
        ],
      }));
      triggerToast(`✅ Soroban Testnet: Cuota de dSBT #042 ampliada en +${extra} ciclos`);
      return;
    }

    setCohort((prev) =>
      prev.map((p) =>
        p.tokenId === tokenId ? { ...p, maxInferences: p.maxInferences + extra } : p,
      ),
    );
    triggerToast(`✅ Soroban Testnet: Cuota de dSBT #0${tokenId} ampliada en +${extra} ciclos`);
  };

  const handleTogglePassStatus = (tokenId: number, nextStatus: PassStatus) => {
    if (tokenId === pass.tokenId) {
      onUpdatePass((prev) => ({
        ...prev,
        status: nextStatus,
        auditLog: [
          {
            id: `adm-status-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('es-PE', { hour12: false }),
            eventType: nextStatus === 'REVOKED' ? 'SCOPE_VIOLATION' : 'PASS_COMPLETED',
            action: `AdminRelayer: setPassStatus(#042, ${nextStatus})`,
            detail: `Estado del pase modificado por el Administrador a ${nextStatus}`,
            txHash: generateShortTxHash(nextStatus),
          },
          ...prev.auditLog,
        ],
      }));
      triggerToast(`🔒 Estado de dSBT #042 actualizado a ${nextStatus}`);
      return;
    }

    setCohort((prev) =>
      prev.map((p) => (p.tokenId === tokenId ? { ...p, status: nextStatus } : p)),
    );
    triggerToast(`🔒 Estado de dSBT #0${tokenId} actualizado a ${nextStatus}`);
  };

  // Acuñar un nuevo Pase S/ 600 desde el Panel Admin hacia Stellar Soroban Testnet
  const handleMintNewPass = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRuc.trim() || !newProject.trim()) return;

    setMinting(true);
    const nextId = Math.max(...allPasses.map((p) => p.tokenId)) + 1;
    const rucHash = await computeSha256Hex(newRuc.trim());
    void dispatchSorobanCallBackground('mint_pass', `token_id:${nextId},ruc:${newRuc.trim()}`);

    await new Promise((r) => setTimeout(r, 350));

    const created: CohortPassRecord = {
      tokenId: nextId,
      tokenFormatted: `dSBT #0${nextId}`,
      companyName: newCompany.trim().toUpperCase(),
      ruc: newRuc.trim(),
      projectTitle: newProject.trim(),
      sectorCiiu: newCiiu,
      status: 'ACTIVE',
      score: 2.5,
      inferencesUsed: 1,
      maxInferences: newMaxInf,
      ticketPriceNum: 600,
      violationsBlocked: 0,
      mintedAt: 'Hoy (Soroban Testnet)',
      rucHash,
    };

    setCohort((prev) => [created, ...prev]);
    setNewCompany('');
    setNewRuc('');
    setNewProject('');
    setMinting(false);
    setActiveTab('pases');
    triggerToast(
      `🎫 Soroban Testnet: ${created.tokenFormatted} acuñado vía mint_pass() y anclado a RUC ${created.ruc} (+S/ 600)`,
    );
  };

  // Simular un ataque de arbitraje en vivo para probar el Firewall On-Chain en Soroban
  const handleSimulateExternalAttack = () => {
    const nowTime = new Date().toLocaleTimeString('es-PE', { hour12: false });
    void dispatchSorobanCallBackground('verify_and_consume', 'token_id:42,violation:20601148923');
    onUpdatePass((prev) => ({
      ...prev,
      auditLog: [
        {
          id: `evt-atk-${Date.now()}`,
          timestamp: nowTime,
          eventType: 'SCOPE_VIOLATION',
          action: 'env.events().publish(("violation", 42)) ➔ HTTP 403',
          detail:
            'Bloqueado por Soroban Smart Contract: Intento de inyectar RUC 20601148923 (Agroindustrias del Valle SAC) en el slot de Calzasur.',
          txHash: generateShortTxHash('soroban-violation'),
        },
        ...prev.auditLog,
      ],
    }));
    triggerToast('🛡️ Firewall Soroban Testnet: Evento ("violation", 42) publicado y llamada IA bloqueada');
  };

  // Exportar reporte CSV de toda la cohorte para administración
  const handleExportCohortCsv = () => {
    const header =
      'Token_ID,Empresa,RUC,Proyecto,Sector_CIIU,Estado_OnChain,Score_Actual,Inferencias_Usadas,Limite_Inferencias,Ingresos_PEN,Intentos_Abuso_Bloqueados';
    const rows = allPasses.map(
      (p) =>
        `${p.tokenFormatted},"${p.companyName}",${p.ruc},"${p.projectTitle}","${p.sectorCiiu}",${
          p.status
        },${p.score.toFixed(1)},${p.inferencesUsed},${p.maxInferences},${p.ticketPriceNum},${
          p.violationsBlocked
        }`,
    );
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Reporte_Admin_Waterloo_Ventures_Cohorte_DER3_Arequipa.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-ink-base text-zinc-100 pb-24">
      {/* BARRA SUPERIOR DEL PANEL ADMIN */}
      <header className="sticky top-0 z-30 border-b border-amber-500/30 bg-ink-base/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-ink-base font-bold shadow-md shadow-amber-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-zinc-100">
                  Waterloo Ventures · Centro de Control SaaS &amp; Relayer On-Chain
                </h1>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300 border border-amber-500/40">
                  ADMIN PANEL
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono">
                Contrato: application_pass_sbt ({SOROBAN_CONTRACT_ID.slice(0, 8)}...{SOROBAN_CONTRACT_ID.slice(-6)}) · Stellar Soroban Testnet
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={getStellarExpertContractUrl(pass.contractAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition-colors"
              title="Inspeccionar el contrato Rust/WASM en Stellar.Expert Testnet"
            >
              <span>Ver Contrato en Stellar.Expert</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleExportCohortCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink-border bg-ink-surface px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-accent hover:text-accent transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exportar Reporte Cohorte (.CSV)</span>
            </button>

            <button
              type="button"
              onClick={onBackToWorkspace}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300 transition-all shadow-md"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a Cabina Postulante (Calzasur)</span>
            </button>
          </div>
        </div>
      </header>

      {/* TOAST DE ACCIONES ADMIN */}
      {adminToast && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-accent/50 bg-ink-surface px-4 py-2.5 text-xs font-mono text-amber-200 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <Zap className="h-4 w-4 text-accent shrink-0" />
          <span>{adminToast}</span>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-6 py-6 sm:py-8 space-y-8">
        {/* TARJETAS KPI DE UNIDAD ECONÓMICA Y MARGEN PROTEGIDO */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Ingresos por Tickets */}
          <div className="rounded-2xl border border-ink-border bg-ink-surface p-5 shadow-md">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Ingresos Tickets Emitidos</span>
              <span className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
                <Coins className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-zinc-100">
              S/ {kpis.totalRevenuePen.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
              <span className="text-emerald-400 font-semibold">
                {kpis.totalTickets} pases dSBT × S/ 600
              </span>
              <span className="text-zinc-500">Cohorte Arequipa</span>
            </div>
          </div>

          {/* KPI 2: Margen Bruto y Costo IA */}
          <div className="rounded-2xl border border-ink-border bg-ink-surface p-5 shadow-md">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Margen Operativo Token-Gated</span>
              <span className="rounded-lg bg-amber-500/15 p-2 text-accent">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">
              {kpis.grossMarginPct}%
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-300">
                Costo Gemini: S/ {kpis.totalAiCostPen.toFixed(2)}
              </span>
              <span className="text-zinc-500">{kpis.totalInferences} ciclos totales</span>
            </div>
          </div>

          {/* KPI 3: Arbitraje Bloqueado On-Chain */}
          <div className="rounded-2xl border border-red-500/30 bg-ink-surface p-5 shadow-md">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Abusos Bloqueados (Smart Contract)</span>
              <span className="rounded-lg bg-red-500/15 p-2 text-red-400">
                <ShieldAlert className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-red-400">
              {kpis.totalViolationsBlocked} intentos
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
              <span className="text-emerald-300">
                S/ {kpis.revenueProtectedPen.toLocaleString('es-PE')} protegidos
              </span>
              <span className="text-zinc-500">HTTP 403 ScopeLock</span>
            </div>
          </div>

          {/* KPI 4: Estado Sesión en Vivo (dSBT #042) */}
          <div className="rounded-2xl border border-accent/40 bg-ink-surface p-5 shadow-md">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Sesión en Vivo (Calzasur #042)</span>
              <span className="rounded-lg bg-accent/15 p-2 text-accent">
                <Ticket className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-zinc-100">
              Score: {globalScore.toFixed(1)} <span className="text-xs text-zinc-500">/ 5.0</span>
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
              <span className={isEligible ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                {isEligible ? '✓ Apto Adjudicación' : 'En Afilado Activo'}
              </span>
              <span className="text-zinc-400">
                {pass.inferencesUsed}/{pass.maxInferences} ciclos
              </span>
            </div>
          </div>
        </section>

        {/* NAVEGACIÓN DE MÓDULOS DEL ADMIN */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-border pb-4">
          <nav className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('pases')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'pases'
                  ? 'bg-accent text-ink-base shadow-sm'
                  : 'bg-ink-surface border border-ink-border text-zinc-300 hover:border-zinc-500'
              }`}
            >
              <Ticket className="h-4 w-4" />
              <span>Gobernanza de Pases dSBT ({allPasses.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('seguridad')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'seguridad'
                  ? 'bg-accent text-ink-base shadow-sm'
                  : 'bg-ink-surface border border-ink-border text-zinc-300 hover:border-zinc-500'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Firewall Anti-Abuso &amp; Log On-Chain ({pass.auditLog.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('agentes')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'agentes'
                  ? 'bg-accent text-ink-base shadow-sm'
                  : 'bg-ink-surface border border-ink-border text-zinc-300 hover:border-zinc-500'
              }`}
            >
              <Bot className="h-4 w-4" />
              <span>Auditoría de los 5 Agentes IA (En Vivo)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('acuñar')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'acuñar'
                  ? 'bg-emerald-500 text-black shadow-sm'
                  : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>Emitir Nuevo Pase S/ 600 (Mint dSBT)</span>
            </button>
          </nav>

          {/* Controles rápidos sobre la demo activa */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onOptimizeAllSections();
                triggerToast('✨ Los 5 agentes subsanaron SuelaTech IA a Score 4.6 / 5.0');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Aprobar SuelaTech IA (1-Clic)</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await onResetDemo();
                triggerToast('🔄 Sesión #042 reiniciada a Score 2.8 / 5.0');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink-border bg-ink-surface px-3 py-2 text-xs text-zinc-300 hover:text-zinc-100 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reiniciar #042</span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            MÓDULO 1: TABLA DE GOBERNANZA DE PASES dSBT (COHORTE AREQUIPA)
           ===================================================================== */}
        {activeTab === 'pases' && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por RUC, empresa, proyecto o dSBT #..."
                  className="w-full rounded-xl border border-ink-border bg-ink-surface pl-9 pr-4 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                {(['ALL', 'ACTIVE', 'COMPLETED', 'REVOKED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-3 py-1.5 border transition-colors ${
                      statusFilter === st
                        ? 'border-accent bg-accent/20 text-accent font-bold'
                        : 'border-ink-border bg-ink-surface text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {st === 'ALL' ? 'Todos' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-ink-border bg-ink-surface shadow-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-ink-raised border-b border-ink-border text-[11px] font-mono uppercase text-zinc-400">
                  <tr>
                    <th className="p-3.5">Token dSBT</th>
                    <th className="p-3.5">Empresa Postulante &amp; RUC (Slot-Lock)</th>
                    <th className="p-3.5">Proyecto &amp; CIIU</th>
                    <th className="p-3.5 text-center">Estado On-Chain</th>
                    <th className="p-3.5 text-center">Score</th>
                    <th className="p-3.5">Consumo TokenGate IA</th>
                    <th className="p-3.5 text-center">Abusos</th>
                    <th className="p-3.5 text-right">Acciones Relayer Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-border/60">
                  {filteredPasses.map((item) => {
                    const pct = Math.min(
                      100,
                      Math.round((item.inferencesUsed / item.maxInferences) * 100),
                    );
                    return (
                      <tr
                        key={item.tokenId}
                        className={`transition-colors hover:bg-ink-raised/40 ${
                          item.isCurrentSession ? 'bg-amber-500/5' : ''
                        }`}
                      >
                        <td className="p-3.5 font-mono whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-accent/20 px-2 py-0.5 font-bold text-accent border border-accent/30">
                              {item.tokenFormatted}
                            </span>
                            {item.isCurrentSession && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 border border-emerald-500/30">
                                EN VIVO
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[10px] text-zinc-500">{item.mintedAt}</p>
                        </td>

                        <td className="p-3.5 min-w-[220px]">
                          <p className="font-bold text-zinc-100">{item.companyName}</p>
                          <p className="font-mono text-[11px] text-accent flex items-center gap-1 mt-0.5">
                            <Lock className="h-3 w-3 text-emerald-400" /> RUC: {item.ruc}
                          </p>
                        </td>

                        <td className="p-3.5 min-w-[220px]">
                          <p className="font-semibold text-zinc-200">{item.projectTitle}</p>
                          <p className="text-[11px] text-zinc-400 truncate max-w-[240px]">
                            {item.sectorCiiu}
                          </p>
                        </td>

                        <td className="p-3.5 text-center font-mono whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                              item.status === 'ACTIVE'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : item.status === 'COMPLETED'
                                ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                                : 'bg-red-500/20 text-red-300 border-red-500/40'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="p-3.5 text-center font-mono whitespace-nowrap">
                          <span
                            className={`text-sm font-bold ${
                              item.score >= 4.0
                                ? 'text-emerald-400'
                                : item.score >= 3.0
                                ? 'text-amber-300'
                                : 'text-red-400'
                            }`}
                          >
                            {item.score.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-zinc-500"> /5.0</span>
                        </td>

                        <td className="p-3.5 min-w-[160px]">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="text-zinc-200">
                              {item.inferencesUsed} / {item.maxInferences}
                            </span>
                            <span className="text-zinc-400">{pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-ink-base overflow-hidden border border-ink-border">
                            <div
                              className={`h-full rounded-full ${
                                item.status === 'REVOKED'
                                  ? 'bg-red-500'
                                  : pct > 85
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>

                        <td className="p-3.5 text-center font-mono">
                          {item.violationsBlocked > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[11px] font-bold text-red-300 border border-red-500/30">
                              <AlertOctagon className="h-3 w-3" /> {item.violationsBlocked}
                            </span>
                          ) : (
                            <span className="text-zinc-500">0</span>
                          )}
                        </td>

                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAddInferences(item.tokenId, 50)}
                              className="rounded-lg border border-ink-border bg-ink-raised px-2.5 py-1 text-[11px] font-mono text-amber-300 hover:border-accent transition-colors"
                              title="Recargar +50 ciclos de inferencia Token-Gated"
                            >
                              +50 Ciclos
                            </button>

                            {item.status !== 'REVOKED' ? (
                              <button
                                type="button"
                                onClick={() => handleTogglePassStatus(item.tokenId, 'REVOKED')}
                                className="rounded-lg border border-red-500/30 bg-red-950/30 px-2.5 py-1 text-[11px] font-mono text-red-300 hover:bg-red-500 hover:text-black transition-colors"
                                title="Revocar pase en el Smart Contract"
                              >
                                Revocar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleTogglePassStatus(item.tokenId, 'ACTIVE')}
                                className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1 text-[11px] font-mono text-emerald-300 hover:bg-emerald-500 hover:text-black transition-colors"
                                title="Reactivar pase en el Smart Contract"
                              >
                                Reactivar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* =====================================================================
            MÓDULO 2: FIREWALL ANTI-ABUSO & LOG DE EVENTOS ON-CHAIN
           ===================================================================== */}
        {activeTab === 'seguridad' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Columna Izquierda: Explicación y Simulador de Firewall */}
            <div className="rounded-2xl border border-red-500/30 bg-ink-surface p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-red-400">
                <ShieldAlert className="h-6 w-6" />
                <h3 className="text-base font-bold text-zinc-100">
                  Firewall TokenGate Anti-Arbitraje
                </h3>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Cada vez que un usuario sube un archivo o solicita recalibrar un bloque con Gemini API, el contrato Rust en Soroban ejecuta{' '}
                <code className="text-accent font-mono">
                  verify_and_consume(env, token_id, attempted_ruc_hash)
                </code>
                .
              </p>
              <div className="rounded-xl border border-ink-border bg-ink-base p-3.5 text-xs font-mono space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Slot RUC #042:</span>
                  <span className="text-emerald-400 font-bold">20609841237 (Calzasur)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Slot CIIU #042:</span>
                  <span className="text-zinc-200">1520 (Calzado Industrial)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Política de Violación:</span>
                  <span className="text-red-400">HTTP 403 + Evento Soroban</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSimulateExternalAttack}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/50 bg-red-500/15 px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-red-500 hover:text-black transition-all"
              >
                <AlertOctagon className="h-4 w-4" />
                <span>Simular Intento de Arbitraje Externo (Test Firewall)</span>
              </button>
            </div>

            {/* Columna Derecha (2 cols): Stream de Eventos On-Chain en Vivo */}
            <div className="lg:col-span-2 rounded-2xl border border-ink-border bg-ink-surface p-5">
              <div className="flex items-center justify-between border-b border-ink-border pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-bold text-zinc-100">
                    Stream de Transacciones y Eventos On-Chain (Stellar Soroban Testnet)
                  </h3>
                </div>
                <a
                  href={getStellarExpertContractUrl(pass.contractAddress)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-cyan-300 hover:underline"
                >
                  <span>Ver en Stellar.Expert</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {pass.auditLog.map((evt) => {
                  const isViolation = evt.eventType === 'SCOPE_VIOLATION';
                  const isCompletedEvt = evt.eventType === 'PASS_COMPLETED';
                  return (
                    <div
                      key={evt.id}
                      className={`rounded-xl border p-3.5 text-xs font-mono ${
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
                            <AlertOctagon className="h-4 w-4 text-red-400" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          )}
                          <span>{evt.action}</span>
                        </span>
                        <span className="text-[11px] text-zinc-400">{evt.timestamp}</span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-300 font-sans">{evt.detail}</p>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500">
                        <span className="truncate max-w-[420px]">Tx Hash: {evt.txHash}</span>
                        {evt.cycleNumber && (
                          <span className="text-amber-400 font-bold">
                            Ciclo #{evt.cycleNumber} / {pass.maxInferences}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* =====================================================================
            MÓDULO 3: AUDITORÍA DE LOS 5 AGENTES IA SOBRE EL EXPEDIENTE ACTIVO
           ===================================================================== */}
        {activeTab === 'agentes' && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-ink-border bg-ink-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-border pb-4">
                <div>
                  <h3 className="text-base font-bold text-zinc-100">
                    Estado de Telemetría de los 5 Agentes Evaluadores (PIEC1AQP-2-P-106-26)
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Inspección administrativa del desempeño de cada agente sobre el expediente de Calzasur SAC.
                  </p>
                </div>
                <span className="rounded-xl bg-ink-base border border-ink-border px-3 py-1.5 font-mono text-xs text-accent">
                  Motor: Gemini Dual-Context (Bases DER 3.0 + Bóveda Empresa)
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {sections.map((sec) => {
                  const ev = evaluateSectionLive(sec, sources);
                  const isMaster = sec.id === 'agente-2-merito';
                  return (
                    <div
                      key={sec.id}
                      className="rounded-xl border border-ink-border bg-ink-base/70 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-zinc-100">{sec.name}</span>
                          <span
                            className={`font-mono text-sm font-bold ${
                              sec.score >= 4.0
                                ? 'text-emerald-400'
                                : sec.score >= 3.0
                                ? 'text-amber-300'
                                : 'text-red-400'
                            }`}
                          >
                            {sec.score.toFixed(1)} / 5.0
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-accent mt-0.5">
                          {sec.weightLabel} {isMaster ? '· 🔑 LLAVE MAESTRA ELIMINATORIA' : ''}
                        </p>
                        <p className="mt-2 text-xs text-zinc-400 line-clamp-2">{ev.diagnosis}</p>
                      </div>

                      <div className="pt-2 border-t border-ink-border/60 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-zinc-400">
                          Subsecciones: {ev.documentedCount}/{ev.totalSubsections} ({ev.completionPct}%)
                        </span>
                        <span
                          className={
                            ev.missingCount === 0 ? 'text-emerald-400 font-bold' : 'text-amber-300'
                          }
                        >
                          {ev.missingCount === 0
                            ? '✓ 100% Verificado'
                            : `${ev.missingCount} pendientes`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* =====================================================================
            MÓDULO 4: ACUÑAR NUEVO PASE S/ 600 (MINT_PASS EN STELLAR SOROBAN)
           ===================================================================== */}
        {activeTab === 'acuñar' && (
          <section className="max-w-2xl mx-auto rounded-2xl border border-emerald-500/40 bg-ink-surface p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Ticket className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-100">
                  Acuñar Nuevo Pase Único de Postulación (S/ 600.00 PEN)
                </h3>
                <p className="text-xs text-zinc-400">
                  Invoca <code className="text-emerald-300 font-mono">mint_pass(env, token_id, ruc_hash, scope_hash, max_cycles)</code> en Stellar Soroban Testnet.
                </p>
              </div>
            </div>

            <form onSubmit={handleMintNewPass} className="mt-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    RUC de la Empresa Postulante (11 dígitos)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={11}
                    value={newRuc}
                    onChange={(e) => setNewRuc(e.target.value)}
                    placeholder="Ej. 20609912345"
                    className="w-full rounded-xl border border-ink-border bg-ink-base px-3.5 py-2.5 font-mono text-zinc-100 focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Razón Social de la Entidad
                  </label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Ej. CURTIEMBRE AUSTRAL S.A.C."
                    className="w-full rounded-xl border border-ink-border bg-ink-base px-3.5 py-2.5 text-zinc-100 focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">
                  Título del Proyecto de Innovación (Para cálculo de scopeHash)
                </label>
                <input
                  type="text"
                  required
                  value={newProject}
                  onChange={(e) => setNewProject(e.target.value)}
                  placeholder="Ej. EcoTanning AI: Dosificación Inteligente libre de Cromo"
                  className="w-full rounded-xl border border-ink-border bg-ink-base px-3.5 py-2.5 text-zinc-100 focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Sector CIIU Vinculado
                  </label>
                  <select
                    value={newCiiu}
                    onChange={(e) => setNewCiiu(e.target.value)}
                    className="w-full rounded-xl border border-ink-border bg-ink-base px-3.5 py-2.5 text-zinc-100 focus:border-accent focus:outline-none"
                  >
                    <option value="CIIU 1511 - Curtido y adobo de cueros">
                      CIIU 1511 - Curtido y adobo de cueros
                    </option>
                    <option value="CIIU 1520 - Fabricación de calzado">
                      CIIU 1520 - Fabricación de calzado
                    </option>
                    <option value="CIIU 1030 - Procesamiento agroindustrial">
                      CIIU 1030 - Procesamiento agroindustrial
                    </option>
                    <option value="CIIU 1311 - Preparación de fibras textiles">
                      CIIU 1311 - Preparación de fibras textiles
                    </option>
                    <option value="CIIU 6201 - Programación informática e IA">
                      CIIU 6201 - Programación informática e IA
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Cuota Autorizada de Inferencias IA
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={500}
                    value={newMaxInf}
                    onChange={(e) => setNewMaxInf(Number(e.target.value) || 150)}
                    className="w-full rounded-xl border border-ink-border bg-ink-base px-3.5 py-2.5 font-mono text-zinc-100 focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-ink-border">
                <span className="font-mono text-zinc-400">
                  Tarifa B2B: <strong className="text-emerald-400">S/ 600.00 PEN</strong> · Vigencia: +45 días
                </span>
                <button
                  type="submit"
                  disabled={minting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-black hover:bg-emerald-400 transition-all shadow-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>{minting ? 'Acuñando en Soroban Testnet...' : 'Acuñar dSBT en Stellar Soroban'}</span>
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

