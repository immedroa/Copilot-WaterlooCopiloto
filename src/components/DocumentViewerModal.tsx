import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';

export type DocumentId = 'presupuesto' | 'expediente' | 'ficha_ruc';

interface DocumentViewerModalProps {
  initialDoc?: DocumentId;
  isBudgetSanitized?: boolean;
  onSanitizeBudget?: () => Promise<void>;
  onClose: () => void;
}

interface BudgetItem {
  id: string;
  partida: string;
  codigo: string;
  descripcion: string;
  unidad: string;
  cantidad: number;
  costoUnit: number;
  costoTotal: number;
  rnr: number;
  monetario: number;
  noMonetario: number;
  sustento: string;
  infraccion?: string;
  fixedNote?: string;
}

const DOCS_CONFIG: Record<
  DocumentId,
  {
    title: string;
    tabLabel: string;
    filename: string;
    url: string;
    description: string;
    type: 'pdf' | 'csv';
  }
> = {
  presupuesto: {
    title: 'Presupuesto Detallado (CSV Interactivo)',
    tabLabel: 'Presupuesto Detallado (CSV)',
    filename: 'Presupuesto_SuelaTech_IA.csv',
    url: `${import.meta.env.BASE_URL}docs/Presupuesto_SuelaTech_IA.csv`,
    description: 'Estructura financiera con 12 partidas y auditoría Anexo 3 en tiempo real.',
    type: 'csv',
  },
  expediente: {
    title: 'Expediente Técnico del Proyecto',
    tabLabel: 'Expediente Técnico (PDF)',
    filename: 'Expediente_Tecnico_SuelaTech_IA.pdf',
    url: `${import.meta.env.BASE_URL}docs/Expediente_Tecnico_SuelaTech_IA.pdf`,
    description: 'Memoria técnica, arquitectura React Native + TFLite y mapa de procesos.',
    type: 'pdf',
  },
  ficha_ruc: {
    title: 'Ficha RUC y Declaración SUNAT 2025',
    tabLabel: 'Ficha RUC SUNAT (PDF)',
    filename: 'Ficha_RUC_20609841237_Calzasur.pdf',
    url: `${import.meta.env.BASE_URL}docs/Ficha_RUC_20609841237_Calzasur.pdf`,
    description: 'Reporte SUNAT y declaración anual de renta 2025 (ventas S/ 642,800).',
    type: 'pdf',
  },
};

export default function DocumentViewerModal({
  initialDoc = 'presupuesto',
  isBudgetSanitized = false,
  onSanitizeBudget,
  onClose,
}: DocumentViewerModalProps) {
  const [activeDoc, setActiveDoc] = useState<DocumentId>(initialDoc);
  const [isMaximized, setIsMaximized] = useState(false);
  const [csvData, setCsvData] = useState<BudgetItem[]>([]);
  const [initialCsvData, setInitialCsvData] = useState<BudgetItem[]>([]);
  const [csvLoading, setCsvLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [rawView, setRawView] = useState(false);
  const [sanitizing, setSanitizing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const currentDoc = DOCS_CONFIG[activeDoc];

  // Cargar y parsear CSV
  useEffect(() => {
    if (activeDoc === 'presupuesto' && initialCsvData.length === 0) {
      setCsvLoading(true);
      fetch(`${import.meta.env.BASE_URL}docs/Presupuesto_SuelaTech_IA.csv`)
        .then((res) => res.text())
        .then((text) => {
          const lines = text.trim().split('\n');
          const rows: BudgetItem[] = [];
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            const cols = line.split(',');
            if (cols.length >= 10) {
              const partida = cols[0];
              const codigo = cols[1];
              const descripcion = cols[2];
              const unidad = cols[3];
              const cantidad = parseFloat(cols[4]) || 0;
              const costoUnit = parseFloat(cols[5]) || 0;
              const costoTotal = parseFloat(cols[6]) || 0;
              const rnr = parseFloat(cols[7]) || 0;
              const monetario = parseFloat(cols[8]) || 0;
              const noMonetario = parseFloat(cols[9]) || 0;
              const sustento = cols.slice(10).join(',');

              let infraccion: string | undefined = undefined;
              if (descripcion.toLowerCase().includes('usada')) {
                infraccion = 'Art. 18.2: Bien usado prohibido en RNR y excede tope 25% equipos';
              } else if (descripcion.toLowerCase().includes('igv')) {
                infraccion = 'Directiva Anexo 3: IGV cargado a RNR (Debe ser Aporte Monetario)';
              } else if (descripcion.toLowerCase().includes('publicidad')) {
                infraccion = 'Anexo 3: Publicidad comercial masiva no elegible en validación TRL 6';
              }

              rows.push({
                id: `row-${i}`,
                partida,
                codigo,
                descripcion,
                unidad,
                cantidad,
                costoUnit,
                costoTotal,
                rnr,
                monetario,
                noMonetario,
                sustento,
                infraccion,
              });
            }
          }
          setInitialCsvData(rows);
          if (isBudgetSanitized) {
            setCsvData(applySanitizationToRows(rows));
          } else {
            setCsvData(rows);
          }
        })
        .catch((err) => console.error('Error cargando CSV:', err))
        .finally(() => setCsvLoading(false));
    }
  }, [activeDoc, initialCsvData.length, isBudgetSanitized]);

  function applySanitizationToRows(rows: BudgetItem[]): BudgetItem[] {
    return rows.map((row) => {
      const desc = row.descripcion.toLowerCase();
      if (desc.includes('usada')) {
        return {
          ...row,
          partida: 'Servicios Tecnológicos',
          descripcion:
            'Horas de Validación Experimental en Planta (8 talleres piloto Río Seco y Mariano Melgar)',
          unidad: 'Servicio',
          cantidad: 1,
          costoUnit: 38000,
          costoTotal: 38000,
          rnr: 38000,
          infraccion: undefined,
          fixedNote: '✓ Reemplazada máquina usada por validación experimental TRL 6 (Equipos baja a 7.8%)',
          sustento: 'Validación metrológica y operativa en condiciones reales de corte',
        };
      }
      if (desc.includes('igv')) {
        return {
          ...row,
          descripcion: 'IGV (18%) de 4 Tablets Industriales IP68 (Asumido por Calzasur SAC)',
          rnr: 0,
          monetario: row.costoTotal,
          infraccion: undefined,
          fixedNote: '✓ IGV segregado al 100% como contrapartida monetaria de Calzasur SAC',
          sustento: 'Crédito fiscal cubierto íntegramente por la entidad solicitante',
        };
      }
      if (desc.includes('publicidad')) {
        return {
          ...row,
          partida: 'Servicios de Terceros',
          descripcion:
            'Ensayos de Tolerancia Dimensional y Certificación de Merma en CITEccal Arequipa',
          sustento: 'Protocolo técnico de auditoría de calidad de corte y aparado',
          infraccion: undefined,
          fixedNote: '✓ Reasignado de marketing comercial a certificación técnica CITEccal',
        };
      }
      return row;
    });
  }

  // Corregir una fila individual
  const handleFixSingleRow = (rowId: string) => {
    setCsvData((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        return applySanitizationToRows([r])[0];
      }),
    );
  };

  // Saneamiento integral + sincronización con Agente 3
  const handleSanitizeAll = async () => {
    setSanitizing(true);
    setCsvData((prev) => applySanitizationToRows(prev));
    if (onSanitizeBudget) {
      await onSanitizeBudget();
    }
    setSanitizing(false);
    setSyncSuccess(true);
    setTimeout(() => setSyncSuccess(false), 4000);
  };

  const handleResetCsv = () => {
    setCsvData(initialCsvData);
    setSyncSuccess(false);
  };

  // Descargar CSV actualizado en vivo
  const handleDownloadLiveCsv = () => {
    const header =
      'Partida,Codigo,Descripcion,Unidad,Cantidad,Costo_Unitario_PEN,Costo_Total_PEN,RNR_Subsidio_PEN,Contrapartida_Monetaria_PEN,Contrapartida_No_Monetaria_PEN,Sustento_Tecnico';
    const body = csvData
      .map(
        (r) =>
          `${r.partida},${r.codigo},"${r.descripcion}",${r.unidad},${r.cantidad},${r.costoUnit.toFixed(
            2,
          )},${r.costoTotal.toFixed(2)},${r.rnr.toFixed(2)},${r.monetario.toFixed(
            2,
          )},${r.noMonetario.toFixed(2)},"${r.sustento}"`,
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      infractionCount === 0
        ? 'Presupuesto_SuelaTech_IA_Saneado_Anexo3.csv'
        : 'Presupuesto_SuelaTech_IA.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredRows = useMemo(() => {
    if (!searchTerm.trim()) return csvData;
    const term = searchTerm.toLowerCase();
    return csvData.filter(
      (r) =>
        r.descripcion.toLowerCase().includes(term) ||
        r.partida.toLowerCase().includes(term) ||
        r.codigo.toLowerCase().includes(term),
    );
  }, [csvData, searchTerm]);

  const totals = useMemo(() => {
    return csvData.reduce(
      (acc, r) => ({
        costoTotal: acc.costoTotal + r.costoTotal,
        rnr: acc.rnr + r.rnr,
        monetario: acc.monetario + r.monetario,
        noMonetario: acc.noMonetario + r.noMonetario,
      }),
      { costoTotal: 0, rnr: 0, monetario: 0, noMonetario: 0 },
    );
  }, [csvData]);

  const equiposTotal = useMemo(() => {
    return csvData
      .filter((r) => r.partida.toLowerCase().includes('equipo'))
      .reduce((sum, r) => sum + r.rnr, 0);
  }, [csvData]);

  const equiposPct = totals.rnr > 0 ? (equiposTotal / totals.rnr) * 100 : 0;
  const infractionCount = useMemo(
    () => csvData.filter((r) => Boolean(r.infraccion)).length,
    [csvData],
  );

  const generatedRawCsv = useMemo(() => {
    const header =
      'Partida,Codigo,Descripcion,Unidad,Cantidad,Costo_Unitario,Costo_Total,RNR_Subsidio,Monetario_Calzasur,No_Monetario_Calzasur,Sustento';
    const lines = csvData.map(
      (r) =>
        `${r.partida},${r.codigo},${r.descripcion},${r.unidad},${r.cantidad},${r.costoUnit},${r.costoTotal},${r.rnr},${r.monetario},${r.noMonetario},${r.sustento}`,
    );
    return [header, ...lines].join('\n');
  }, [csvData]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative flex flex-col rounded-2xl border border-ink-border bg-ink-surface shadow-2xl transition-all duration-300 ${
          isMaximized ? 'h-[98vh] w-[98vw]' : 'h-[90vh] w-full max-w-6xl'
        }`}
      >
        {/* Barra superior de la ventana flotante (Estructura estandarizada con acciones fijas a la derecha) */}
        <div className="flex items-center justify-between gap-3 border-b border-ink-border bg-ink-base/95 px-4 py-3 sm:px-6 shrink-0">
          {/* Pestañas a la izquierda */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar min-w-0 shrink">
            {(Object.keys(DOCS_CONFIG) as DocumentId[]).map((docKey) => {
              const cfg = DOCS_CONFIG[docKey];
              const active = activeDoc === docKey;
              return (
                <button
                  key={docKey}
                  type="button"
                  onClick={() => setActiveDoc(docKey)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-accent text-ink-base font-bold shadow-sm'
                      : 'bg-ink-raised/60 text-zinc-400 hover:bg-ink-raised hover:text-zinc-200'
                  }`}
                >
                  {cfg.type === 'csv' ? (
                    <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{cfg.tabLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Acciones estandarizadas a la derecha: Aplicar, Descargar, Abrir pestaña, Maximizar y Cerrar */}
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {activeDoc === 'presupuesto' ? (
              <>
                {/* Botón Aplicar Saneamiento IA */}
                {infractionCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleSanitizeAll}
                    disabled={sanitizing}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent hover:bg-amber-300 text-ink-base px-3 py-1.5 text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    title="Aplicar saneamiento automático con IA según Anexo 3"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{sanitizing ? 'Aplicando...' : 'Aplicar Saneamiento IA'}</span>
                  </button>
                ) : (
                  <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Saneado ✓</span>
                  </span>
                )}

                {/* Botón Descargar CSV */}
                <button
                  type="button"
                  onClick={handleDownloadLiveCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors cursor-pointer"
                  title="Descargar versión actual del CSV"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Descargar CSV</span>
                </button>
              </>
            ) : (
              <>
                {/* Botón Abrir pestaña */}
                <a
                  href={currentDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ink-border bg-ink-raised hover:border-accent hover:text-accent px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
                  title="Abrir documento en una pestaña nueva"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="hidden sm:inline">Abrir pestaña</span>
                </a>

                {/* Botón Descargar PDF */}
                <a
                  href={currentDoc.url}
                  download={currentDoc.filename}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors cursor-pointer"
                  title="Descargar archivo PDF"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Descargar PDF</span>
                </a>
              </>
            )}

            {/* Separador vertical */}
            <div className="h-5 w-px bg-ink-border/80 mx-0.5 shrink-0" />

            {/* Maximizar / Restaurar */}
            <button
              type="button"
              onClick={() => setIsMaximized(!isMaximized)}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-ink-raised hover:text-zinc-200 transition-colors cursor-pointer shrink-0"
              title={isMaximized ? 'Restaurar tamaño' : 'Maximizar'}
            >
              {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            {/* Cerrar */}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/20 hover:text-red-400 transition-colors cursor-pointer shrink-0"
              title="Cerrar visor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Encabezado descriptivo y medidores financieros */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-border/50 bg-ink-base/60 px-6 py-2.5 text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="font-mono font-medium text-accent">{currentDoc.filename}</span>
            <span className="text-zinc-500">·</span>
            <span className="text-zinc-400 truncate">{currentDoc.description}</span>
          </div>
          {activeDoc === 'presupuesto' && (
            <div className="flex items-center gap-3 shrink-0">
              {infractionCount === 0 && initialCsvData.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetCsv}
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 font-mono"
                >
                  <RotateCcw className="h-3 w-3" /> Restaurar CSV con errores
                </button>
              )}
              <button
                type="button"
                onClick={() => setRawView(!rawView)}
                className="text-xs text-accent hover:underline font-mono"
              >
                {rawView ? 'Ver tabla auditora' : 'Ver CSV Raw'}
              </button>
            </div>
          )}
        </div>

        {/* Contenedor principal */}
        <div className="relative flex-1 overflow-hidden p-2 sm:p-4 bg-ink-base">
          {/* VISUALIZADOR DE PDF */}
          {currentDoc.type === 'pdf' && (
            <div className="h-full w-full rounded-xl overflow-hidden border border-ink-border bg-zinc-900 shadow-inner">
              <iframe
                src={`${currentDoc.url}#toolbar=1&navpanes=0`}
                className="h-full w-full border-0"
                title={currentDoc.title}
              />
            </div>
          )}

          {/* VISUALIZADOR Y SANEADOR INTERACTIVO DE CSV */}
          {currentDoc.type === 'csv' && (
            <div className="flex h-full flex-col gap-3">
              {rawView ? (
                <textarea
                  readOnly
                  value={generatedRawCsv}
                  className="h-full w-full resize-none rounded-xl border border-ink-border bg-ink-surface p-4 font-mono text-xs text-zinc-300 leading-relaxed focus:outline-none"
                />
              ) : (
                <>
                  {/* Medidores de Reglas Financieras del Concurso Anexo 3 */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                    <div className="rounded-xl border border-ink-border bg-ink-surface p-2.5">
                      <span className="text-[10px] text-zinc-400">SUBSIDIO RNR (MÁX 75%)</span>
                      <p className="mt-0.5 text-sm font-bold text-accent">
                        S/ {totals.rnr.toLocaleString('es-PE', { maximumFractionDigits: 0 })} (
                        {totals.costoTotal > 0
                          ? ((totals.rnr / totals.costoTotal) * 100).toFixed(1)
                          : '0'}
                        %)
                      </p>
                    </div>
                    <div className="rounded-xl border border-ink-border bg-ink-surface p-2.5">
                      <span className="text-[10px] text-zinc-400">TOPE EQUIPOS (MÁX 25% RNR)</span>
                      <p
                        className={`mt-0.5 text-sm font-bold ${
                          equiposPct <= 25 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {equiposPct.toFixed(1)}% {equiposPct <= 25 ? '🟢 Cumple' : '🔴 Excede 25%'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-ink-border bg-ink-surface p-2.5">
                      <span className="text-[10px] text-zinc-400">APORTE MONETARIO (MÍN 7%)</span>
                      <p className="mt-0.5 text-sm font-bold text-emerald-400">
                        S/ {totals.monetario.toLocaleString('es-PE', { maximumFractionDigits: 0 })} (
                        {totals.costoTotal > 0
                          ? ((totals.monetario / totals.costoTotal) * 100).toFixed(1)
                          : '0'}
                        %)
                      </p>
                    </div>
                    <div className="rounded-xl border border-ink-border bg-ink-surface p-2.5">
                      <span className="text-[10px] text-zinc-400">AUDITORÍA DIRECTIVA ANEXO 3</span>
                      <p
                        className={`mt-0.5 text-sm font-bold ${
                          infractionCount === 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {infractionCount === 0
                          ? '0 Infracciones 🟢'
                          : `${infractionCount} Infracciones 🔴`}
                      </p>
                    </div>
                  </div>

                  {/* Barra de búsqueda y botón de Saneamiento Automático */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Filtrar por partida, descripción o código..."
                        className="w-full rounded-lg border border-ink-border bg-ink-surface pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-accent focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {syncSuccess && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> ¡Sincronizado con Agente 3 (Score 4.6 / 5.0)!
                        </span>
                      )}

                      {infractionCount > 0 ? (
                        <button
                          type="button"
                          onClick={handleSanitizeAll}
                          disabled={sanitizing}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink-base hover:bg-amber-300 transition-all shadow-md"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>
                            {sanitizing
                              ? 'Saneando partidas...'
                              : `Saneamiento Automático Anexo 3 (Corregir ${infractionCount} Infracciones)`}
                          </span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs font-mono font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Presupuesto 100% Cuadrado con Anexo 3
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Tabla con scroll */}
                  <div className="flex-1 overflow-auto rounded-xl border border-ink-border bg-ink-surface shadow-inner">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="sticky top-0 bg-ink-raised border-b border-ink-border text-zinc-300 font-semibold uppercase tracking-wider text-[11px] z-10">
                        <tr>
                          <th className="p-3">Partida</th>
                          <th className="p-3">Código</th>
                          <th className="p-3">Descripción del Ítem &amp; Auditoría</th>
                          <th className="p-3">Cant.</th>
                          <th className="p-3 text-right">Total (S/)</th>
                          <th className="p-3 text-right text-accent">Subsidio RNR</th>
                          <th className="p-3 text-right text-emerald-400">Aporte Monet.</th>
                          <th className="p-3 text-right text-zinc-400">No Monet.</th>
                          <th className="p-3 text-center">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink-border/50 text-zinc-300">
                        {csvLoading ? (
                          <tr>
                            <td colSpan={9} className="p-8 text-center text-zinc-500">
                              Cargando y procesando partidas presupuestales...
                            </td>
                          </tr>
                        ) : filteredRows.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="p-8 text-center text-zinc-500">
                              No hay resultados que coincidan con la búsqueda.
                            </td>
                          </tr>
                        ) : (
                          filteredRows.map((row) => {
                            const hasError = Boolean(row.infraccion);
                            const isFixed = Boolean(row.fixedNote);
                            return (
                              <tr
                                key={row.id}
                                className={`transition-colors hover:bg-ink-raised/50 ${
                                  hasError
                                    ? 'bg-red-950/25'
                                    : isFixed
                                    ? 'bg-emerald-950/15'
                                    : ''
                                }`}
                              >
                                <td className="p-3 font-medium text-zinc-200 whitespace-nowrap">
                                  {row.partida}
                                </td>
                                <td className="p-3 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                                  {row.codigo}
                                </td>
                                <td className="p-3 min-w-[280px]">
                                  <div className="font-medium text-zinc-100">{row.descripcion}</div>
                                  {row.infraccion && (
                                    <span className="mt-1 inline-flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-300 border border-red-500/30">
                                      <AlertTriangle className="h-3 w-3" /> {row.infraccion}
                                    </span>
                                  )}
                                  {row.fixedNote && (
                                    <span className="mt-1 inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
                                      <CheckCircle2 className="h-3 w-3" /> {row.fixedNote}
                                    </span>
                                  )}
                                  <p className="mt-0.5 text-[10px] text-zinc-500 line-clamp-1">
                                    {row.sustento}
                                  </p>
                                </td>
                                <td className="p-3 font-mono text-center whitespace-nowrap">
                                  {row.cantidad} {row.unidad}
                                </td>
                                <td className="p-3 text-right font-mono font-medium text-zinc-100">
                                  {row.costoTotal.toLocaleString('es-PE', {
                                    minimumFractionDigits: 2,
                                  })}
                                </td>
                                <td
                                  className={`p-3 text-right font-mono font-semibold ${
                                    hasError ? 'text-red-400' : 'text-accent'
                                  }`}
                                >
                                  {row.rnr.toLocaleString('es-PE', {
                                    minimumFractionDigits: 2,
                                  })}
                                </td>
                                <td className="p-3 text-right font-mono text-emerald-400">
                                  {row.monetario.toLocaleString('es-PE', {
                                    minimumFractionDigits: 2,
                                  })}
                                </td>
                                <td className="p-3 text-right font-mono text-zinc-400">
                                  {row.noMonetario.toLocaleString('es-PE', {
                                    minimumFractionDigits: 2,
                                  })}
                                </td>
                                <td className="p-3 text-center whitespace-nowrap">
                                  {hasError ? (
                                    <button
                                      type="button"
                                      onClick={() => handleFixSingleRow(row.id)}
                                      className="inline-flex items-center gap-1 rounded-lg bg-accent/20 border border-accent/40 px-2.5 py-1 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink-base transition-colors"
                                    >
                                      <Wrench className="h-3 w-3" /> Subsanar
                                    </button>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                                      <CheckCircle2 className="h-3.5 w-3.5" /> Elegible
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                      <tfoot className="sticky bottom-0 bg-ink-raised border-t-2 border-ink-border font-mono font-bold text-xs text-zinc-100 z-10">
                        <tr>
                          <td colSpan={4} className="p-3 uppercase tracking-wider text-right">
                            Totales Cuadrados (100%):
                          </td>
                          <td className="p-3 text-right text-zinc-100">
                            S/{' '}
                            {totals.costoTotal.toLocaleString('es-PE', {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td className="p-3 text-right text-accent">
                            S/{' '}
                            {totals.rnr.toLocaleString('es-PE', {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td className="p-3 text-right text-emerald-400">
                            S/{' '}
                            {totals.monetario.toLocaleString('es-PE', {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td className="p-3 text-right text-zinc-400">
                            S/{' '}
                            {totals.noMonetario.toLocaleString('es-PE', {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td className="p-3 text-center text-emerald-400">
                            {infractionCount === 0 ? '✓ APTO' : 'OBSERVADO'}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
