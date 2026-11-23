import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Coins,
  Cpu,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderCheck,
  Globe,
  KeyRound,
  Landmark,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react';
import type { DocumentId } from '@/components/DocumentViewerModal';
import type { ApplicationPass } from '@/lib/passGovernance';

export type JourneyStage = 'auth' | 'questionnaire' | 'documents' | 'workspace';

interface CustomerJourneyWizardProps {
  currentStage: Exclude<JourneyStage, 'workspace'>;
  pass: ApplicationPass;
  onSelectStage: (stage: JourneyStage) => void;
  onPreviewDoc: (docId: DocumentId) => void;
  onCompleteOnboarding: () => void;
}

export default function CustomerJourneyWizard({
  currentStage,
  pass,
  onSelectStage,
  onPreviewDoc,
  onCompleteOnboarding,
}: CustomerJourneyWizardProps) {
  const [authenticating, setAuthenticating] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [mintingAndTriaging, setMintingAndTriaging] = useState(false);

  // Datos pre-resueltos del caso oficial Calzasur / SuelaTech IA (PIEC1AQP-2-P-106-26)
  const [repName, setRepName] = useState('Carlos Alberto Mamani Quispe');
  const [repDni, setRepDni] = useState('29481023');
  const [repRole, setRepRole] = useState(
    'Gerente General & Coordinador General del Proyecto (50% dedicación)',
  );
  const [repEmail, setRepEmail] = useState('cmamani@calzasur.pe');
  const [repPhone, setRepPhone] = useState('+51 959 482 110');

  const [ruc, setRuc] = useState('20609841237');
  const [companyName, setCompanyName] = useState('MANUFACTURAS Y CALZADO DEL SUR S.A.C. (CALZASUR)');
  const [ciiu, setCiiu] = useState('CIIU 1520 — Fabricación de calzado de cuero e industrial');
  const [address, setAddress] = useState(
    'Av. Argentina 1420, Zona Industrial Mariano Melgar, Arequipa',
  );
  const [yearsActive, setYearsActive] = useState(
    '4 años de operación continua (Inscripción SUNAT: 2022)',
  );
  const [annualSales, setAnnualSales] = useState(
    'S/ 642,800 PEN (120.1 UIT — Pyme Manufacturera Elegible)',
  );
  const [associatedEntity, setAssociatedEntity] = useState(
    'Universidad Católica de Santa María (UCSM) + CITEccal Arequipa',
  );

  const [projectTitle, setProjectTitle] = useState(
    'SuelaTech IA: Visión Computacional On-Device para Control de Calidad y Optimización de Corte',
  );
  const [pdeAxis, setPdeAxis] = useState(
    'AEI2: Manufactura avanzada y de potencial exportador + Área Transversal Arequipa Verde',
  );
  const [trlJump, setTrlJump] = useState(
    'TRL 4 actual (MobileNetV3+UNet 91.4% mAP@50 en laboratorio) ➔ Meta TRL 6 (Piloto en 8 talleres)',
  );
  const [coreProblem, setCoreProblem] = useState(
    '21.4% de merma de cuero crupón por tizado manual y 8.7% de rechazo por fallas de simetría en talleres de Arequipa.',
  );
  const [budgetSummary, setBudgetSummary] = useState(
    'Costo Total: S/ 260,000 | Subsidio RNR (75%): S/ 195,000 | Contrapartida Calzasur (25%): S/ 65,000',
  );

  const handleSimulatedAuth = async () => {
    setAuthenticating(true);
    await new Promise((r) => setTimeout(r, 600));
    setAuthenticating(false);
    onSelectStage('questionnaire');
  };

  const handleFinishDocumentsAndTriage = async () => {
    setMintingAndTriaging(true);
    await new Promise((r) => setTimeout(r, 850));
    setMintingAndTriaging(false);
    onCompleteOnboarding();
  };

  return (
    <div className="min-h-screen bg-[#0b0d12] text-zinc-100 flex flex-col justify-between selection:bg-amber-500/30">
      {/* =====================================================================
          MOMENTO 0: CREAR CUENTA (LIMPIO, MINIMALISTA ESTILO LUMA)
          NO APARECE NADA DE CALZASUR NI DATOS PREVIOS. PANTALLA DE ENTRADA REAL.
         ===================================================================== */}
      {currentStage === 'auth' && (
        <div className="min-h-screen flex flex-col justify-between">
          {/* Top Bar Minimalista */}
          <header className="flex items-center justify-between px-6 sm:px-12 py-5 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-800 text-amber-400 font-bold">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="font-semibold text-zinc-200 tracking-tight text-sm">
                copiloto<span className="text-amber-400 font-bold">waterloo</span>
              </span>
            </div>

            <div className="flex items-center gap-6">
              <span className="hidden sm:inline text-zinc-500">
                Plataforma de Afilado para Fondos Concursables
              </span>
              <button
                type="button"
                onClick={handleSimulatedAuth}
                className="rounded-full border border-zinc-700 bg-zinc-900/80 px-4 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 transition-colors cursor-pointer"
              >
                Iniciar sesión
              </button>
            </div>
          </header>

          {/* Tarjeta Central de Ingreso / Registro (Estilo Luma) */}
          <main className="flex-1 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-[420px] rounded-3xl border border-zinc-800/80 bg-[#14161d] p-7 sm:p-9 shadow-2xl shadow-black/80">
              {/* Ícono superior circular */}
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800/80 text-zinc-200 mb-6">
                <Sparkles className="h-5 w-5 text-amber-400" />
              </div>

              {/* Títulos limpios de bienvenida */}
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Bienvenido a Copiloto Waterloo
              </h1>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                Herramienta de IA para PyMEs. Prepara tu proyecto para levantar capital no reembolsable (hasta S/ 195,000) en el concurso de innovación.
              </p>

              {/* Formulario de registro/ingreso */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSimulatedAuth();
                }}
                className="mt-6 space-y-3"
              >
                <div>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
                    <span>Correo corporativo</span>
                    <span className="text-zinc-500 hover:text-zinc-300 cursor-pointer">
                      Usar RUC
                    </span>
                  </div>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="tu@empresa.pe"
                    className="w-full rounded-xl border border-zinc-700/80 bg-zinc-900/90 px-3.5 py-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authenticating}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 px-4 py-3 text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  {authenticating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Iniciando sesión...</span>
                    </>
                  ) : (
                    <span>Continuar con correo</span>
                  )}
                </button>
              </form>

              {/* Separador */}
              <div className="my-4 flex items-center gap-3 text-[11px] text-zinc-600">
                <div className="h-px flex-1 bg-zinc-800" />
                <span>o</span>
                <div className="h-px flex-1 bg-zinc-800" />
              </div>

              {/* Botón Ingresar con Google (1-Clic) */}
              <button
                type="button"
                disabled={authenticating}
                onClick={handleSimulatedAuth}
                className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-zinc-700/80 bg-zinc-900/80 hover:bg-zinc-800 px-4 py-3 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                {/* Google G Icon */}
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>Iniciar sesión con Google</span>
              </button>

              {/* Badge On-Chain Soroban Testnet: Slot-Locking de Exclusividad */}
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-2.5 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2 text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-semibold">dSBT #042 · Slot Bloqueado en Soroban</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-sans">RUC 20609841237</span>
              </div>

              {/* Botón Acceso Rápido con Clave / Invitación */}
              <button
                type="button"
                disabled={authenticating}
                onClick={handleSimulatedAuth}
                className="mt-2.5 w-full flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-transparent hover:bg-zinc-900 px-4 py-2.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Iniciar sesión con clave de acceso</span>
              </button>
            </div>
          </main>

          {/* Footer sutil */}
          <footer className="text-center py-6 text-[11px] text-zinc-600">
            Copiloto Waterloo · Herramienta inteligente para postulaciones a concursos &amp; fondos de innovación
          </footer>
        </div>
      )}

      {/* =====================================================================
          ETAPA 2: CUESTIONARIO YA RESUELTO EN BASE AL CASO DE LA EMPRESA
          (SE DESPLIEGA AUTOMÁTICAMENTE TRAS DAR CLICK A INICIAR SESIÓN / CREAR CUENTA)
         ===================================================================== */}
      {currentStage === 'questionnaire' && (
        <div className="max-w-4xl mx-auto w-full px-6 py-8 space-y-6">
          {/* Header de la Etapa 2 */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Cuenta creada con éxito · Sesión activa</span>
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Datos de la Empresa y Proyecto
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Hemos pre-completado el cuestionario oficial en base a la información registrada de tu postulación.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectStage('documents')}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 px-5 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-md"
            >
              <span>Continuar a Documentos</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* 1. Datos del Representante Legal */}
          <div className="rounded-2xl border border-zinc-800 bg-[#12141a] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-amber-400" />
              <span>1. Representante Legal y Coordinación</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  value={repName}
                  onChange={(e) => setRepName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">DNI / Documento de Identidad</label>
                <input
                  type="text"
                  value={repDni}
                  onChange={(e) => setRepDni(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 font-mono text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={repEmail}
                  onChange={(e) => setRepEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 font-mono text-amber-300 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Teléfono</label>
                <input
                  type="text"
                  value={repPhone}
                  onChange={(e) => setRepPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 font-mono text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-zinc-400 mb-1">Cargo y Dedicación</label>
                <input
                  type="text"
                  value={repRole}
                  onChange={(e) => setRepRole(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 2. Datos de la Empresa (RUC) */}
          <div className="rounded-2xl border border-zinc-800 bg-[#12141a] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-amber-400" />
              <span>2. Entidad Postulante (RUC Activo y Habido)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">RUC de la Empresa</label>
                <input
                  type="text"
                  value={ruc}
                  onChange={(e) => setRuc(e.target.value)}
                  className="w-full rounded-xl border border-emerald-500/30 bg-zinc-900/90 px-3.5 py-2.5 font-mono font-bold text-emerald-300 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Razón Social</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Actividad Económica (CIIU)</label>
                <input
                  type="text"
                  value={ciiu}
                  onChange={(e) => setCiiu(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">Ventas Anuales (Último ejercicio)</label>
                <input
                  type="text"
                  value={annualSales}
                  onChange={(e) => setAnnualSales(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 font-mono text-emerald-300 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-zinc-400 mb-1">Dirección y Planta Piloto</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 3. Datos del Proyecto */}
          <div className="rounded-2xl border border-zinc-800 bg-[#12141a] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-amber-400" />
              <span>3. Datos Técnicos y Financiamiento</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Título del Proyecto</label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-400 mb-1">Área Priorizada PDE Arequipa</label>
                  <input
                    type="text"
                    value={pdeAxis}
                    onChange={(e) => setPdeAxis(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-zinc-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Madurez Tecnológica (TRL)</label>
                  <input
                    type="text"
                    value={trlJump}
                    onChange={(e) => setTrlJump(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 font-mono text-amber-300 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Presupuesto y Cofinanciamiento</label>
                <input
                  type="text"
                  value={budgetSummary}
                  onChange={(e) => setBudgetSummary(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 font-mono text-emerald-300 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Botones de navegación Etapa 2 */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => onSelectStage('auth')}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectStage('documents')}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 px-6 py-3 text-xs font-bold transition-all cursor-pointer shadow-lg"
            >
              <span>Confirmar y Revisar Documentos Cargados</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          ETAPA 3: DOCUMENTOS YA CARGADOS Y PREVISUALIZABLES
         ===================================================================== */}
      {currentStage === 'documents' && (
        <div className="max-w-4xl mx-auto w-full px-6 py-8 space-y-6">
          {/* Header Etapa 3 */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <FolderCheck className="h-4 w-4" />
                <span>Bóveda documental del proyecto</span>
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Documentos Listos para Evaluación
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Los expedientes ya están vinculados y puedes previsualizarlos en tiempo real.
              </p>
            </div>

            <button
              type="button"
              disabled={mintingAndTriaging}
              onClick={handleFinishDocumentsAndTriage}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-5 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-md"
            >
              {mintingAndTriaging ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Iniciando 5 Agentes...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Abrir Tablero de 5 Agentes</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {/* Lista de documentos cargados */}
          <div className="space-y-3">
            {/* 1. Ficha RUC */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-[#12141a] p-5 hover:border-zinc-700 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-zinc-100 truncate">
                      Ficha_RUC_20609841237_Calzasur.pdf
                    </p>
                    <span className="rounded bg-emerald-500/15 text-emerald-300 px-2 py-0.5 text-[10px] font-mono">
                      Cargado
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    SUNAT Activo/Habido · Ventas anuales S/ 642,800
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPreviewDoc('ficha_ruc')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-cyan-400" />
                <span>Previsualizar</span>
              </button>
            </div>

            {/* 2. Expediente Técnico */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-[#12141a] p-5 hover:border-zinc-700 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-zinc-100 truncate">
                      Expediente_Tecnico_SuelaTech_IA.pdf
                    </p>
                    <span className="rounded bg-emerald-500/15 text-emerald-300 px-2 py-0.5 text-[10px] font-mono">
                      Cargado
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Memoria descriptiva · Visión computacional On-Device (TRL 4 a TRL 6)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPreviewDoc('expediente')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-amber-400" />
                <span>Previsualizar</span>
              </button>
            </div>

            {/* 3. Presupuesto CSV */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-[#12141a] p-5 hover:border-zinc-700 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-zinc-100 truncate">
                      Presupuesto_SuelaTech_IA.csv
                    </p>
                    <span className="rounded bg-emerald-500/15 text-emerald-300 px-2 py-0.5 text-[10px] font-mono">
                      Cargado
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    12 partidas por S/ 260,000 · Auditor Anexo 3 interactivo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPreviewDoc('presupuesto')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                <span>Previsualizar</span>
              </button>
            </div>
          </div>

          {/* Botones de navegación Etapa 3 */}
          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={() => onSelectStage('questionnaire')}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver al cuestionario</span>
            </button>

            <button
              type="button"
              disabled={mintingAndTriaging}
              onClick={handleFinishDocumentsAndTriage}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-6 py-3 text-xs font-bold transition-all cursor-pointer shadow-lg"
            >
              {mintingAndTriaging ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Cargando Tablero...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Abrir Tablero de 5 Agentes</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
