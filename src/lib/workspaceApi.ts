import { supabase } from '@/lib/supabase';
import type { NewSourceInput, Section, Source, SourceKind, UpdateSectionInput } from '@/types/workspace';

interface SectionRow {
  id: string;
  name: string;
  weight_label: string;
  score: number | string;
  diagnosis: string;
  gap: string;
  draft: string;
  max_chars: number;
  sort_order: number;
}

interface SourceRow {
  id: string;
  kind: SourceKind;
  name: string;
  note: string;
  created_at: string;
}

const SECTION_COLUMNS = 'id, name, weight_label, score, diagnosis, gap, draft, max_chars, sort_order';
const SOURCE_COLUMNS = 'id, kind, name, note, created_at';

const SECTIONS_STORAGE_KEY = 'suelatech:sections:v5';
const SOURCES_STORAGE_KEY = 'suelatech:sources:v6';

export const DEFAULT_SECTIONS: SectionRow[] = [
  {
    id: 'agente-1-legal',
    name: 'Agente 1: Legal y Elegibilidad',
    weight_label: 'Bloques A.1, A.2, A.3, E.1 · Pase / No Pase',
    score: 4.8,
    max_chars: 3500,
    sort_order: 1,
    diagnosis:
      'Elegibilidad jurídica verificada: RUC 20609841237 (CALZASUR) en Mariano Melgar, 4 años de operación continua, ventas 2025 S/ 642,800 (< 150 UIT), calificación SBS Normal y sin deudas SUNAT.',
    gap: 'Documentación al 95%. Pendiente verificar carga final del Formato I (Lista de Chequeo y Compromisos) firmado por el Representante Legal antes del 12/11 a la 1:00 p.m.',
    draft: `A.1 DATOS GENERALES Y A.2 ENTIDAD PARTICIPANTE:
- Código de Postulación: PIEC1AQP-2-P-106-26.
- Entidad Solicitante: MANUFACTURAS Y CALZADO DEL SUR S.A.C. ("CALZASUR") | RUC: 20609841237 | CIIU: 1520 (Fabricación de calzado).
- Antigüedad: 4 años de operación ininterrumpida (Inicio: 14/03/2022). Cumple requisito >= 1 año.
- Ventas Anuales 2025: S/ 642,800.00 (Rango Microempresa: > 0 hasta S/ 802,500 = 150 UIT).
- Domicilio Fiscal y Sede Productiva: Mariano Melgar, Arequipa (Ubigeo: 040109). Partida Registral SUNARP N° 11348291.
- Personal en Planilla: 18 operarios y técnicos en planta.

A.3 ANTECEDENTES Y E.1 ADJUNTOS LEGALES:
- Cumplimiento Legal: RUC Activo y Habido, calificación crediticia "Normal" en SBS, sin deudas coactivas en SUNAT y sin convenios RNR vigentes.
- Requisitos Adjuntos: DJ Anual Renta 2025 (PDT 710), Partida Registral con vigencia de poder < 30 días, y Formato I de compromisos legales suscrito por el Representante Legal.`,
  },
  {
    id: 'agente-2-merito',
    name: 'Agente 2: Mérito Innovador y TRL',
    weight_label: 'Bloques B.1, B.2, C.8 · 40% Llave Maestra',
    score: 2.6,
    max_chars: 3500,
    sort_order: 2,
    diagnosis:
      'TRL 4 preliminar. La solución SuelaTech IA está descrita conceptualmente, pero falta documentar las métricas de precisión en laboratorio (mAP@50) y cartas de intención de talleres piloto.',
    gap: 'BLOQUEADO (Llave Maestra Art. 14.2): Requiere nota >= 3.0 por ambos evaluadores. Falta incorporar evidencia experimental auditada y adjuntar la Ficha PDF de la Calculadora TRL (C.8.1).',
    draft: `B.1 PROBLEMA CUANTIFICADO Y B.2 SOLUCIÓN INNOVADORA:
En Arequipa operan más de 420 talleres fabricantes de calzado (14% de la producción nacional). El 92% realiza el corte de manera manual empírica, generando entre 18% y 24% de merma de cuero curtido (55% del costo de fabricación), con pérdidas estimadas de S/ 94,000 anuales por taller.

La solución SuelaTech IA es una plataforma móvil Android/iOS (React Native + TensorFlow Lite) conectada a backend cloud que opera directamente en la mesa de corte:
1. Módulo 1 (Escáner Óptico On-Device): Mapea en <2s contornos, cicatrices y fallas de la piel con marcadores ArUco.
2. Módulo 2 (Smart Nesting 2D): Algoritmo de empaquetamiento irregular 2D que esquiva fallas y proyecta el corte óptimo, bajando la merma al 11%.
3. Módulo 3 (QC Pocket): Verificación dimensional pre-vulcanizado con tolerancia ±0.5 mm.

Grado de Diferenciación: Nivel País frente a mesas automatizadas láser de USD 85,000 (Lectra/Zünd). Nivel de Madurez Tecnológica de entrada: TRL 4 (Laboratorio) con meta de salida TRL 6 (Validación en planta).`,
  },
  {
    id: 'agente-3-tecnica-presupuesto',
    name: 'Agente 3: Calidad Técnica y Presupuesto',
    weight_label: 'Bloques C.4, C.5, D.1 · 20% Criterio II',
    score: 1.8,
    max_chars: 3500,
    sort_order: 3,
    diagnosis:
      '3 infracciones normativas detectadas en D.1: Máquina troqueladora usada (S/ 38k), Equipos al 28.7% superando tope del 25%, IGV en RNR y gasto publicitario en redes sociales.',
    gap: 'Infracción directa al Art. 18.2 y Anexo 3. Requiere reasignar el saldo de equipos usados y marketing hacia pruebas en planta y certificación CITEccal, segregando el IGV a aporte monetario.',
    draft: `C.4 OBJETIVOS, C.5 METODOLOGÍA Y D.1 PRESUPUESTO:
- Objetivo General: Desarrollar y validar en planta la plataforma SuelaTech IA con visión computacional On-Device para optimización de corte y control dimensional en 6 meses de ejecución.
- Metodología C.5: Ensayos experimentales con marcadores fiduciales ArUco en 8 talleres piloto de Río Seco y Mariano Melgar (adjuntar PDF obligatorio C.5.1 con diagramas).

D.1 PRESUPUESTO POR PARTIDAS (TOTAL S/ 237,000):
- RNR Solicitado: S/ 195,000 (75%) | Monetario: S/ 9,000 (3.8%) | No Monetario: S/ 33,000 (13.9%).
- Partidas Observadas: Troqueladora usada S/ 38,000 con cargo a RNR, Equipos al 28.7% (> tope 25% = S/ 48,750), IGV de tablets en RNR y Publicidad Facebook/TikTok (S/ 10,000) no elegible.
- Carta Fianza: S/ 5,000 a favor de la Universidad Católica de Santa María para el primer desembolso.`,
  },
  {
    id: 'agente-4-mercado-equipo',
    name: 'Agente 4: Mercado, Negocio y Equipo',
    weight_label: 'Bloques A.4, C.1, C.3, C.7 · 30% Criterio III y IV',
    score: 3.2,
    max_chars: 3500,
    sort_order: 4,
    diagnosis:
      'Modelo de negocio B2B SaaS planteado y equipo técnico definido, pero falta adjuntar cartas de intención de talleres (tracción temprana) y formalizar los Formatos II y III de CVs.',
    gap: 'Para subir a 4.5+: Documentar validación de mercado con los 6 talleres piloto en Río Seco y cargar los perfiles de los RRHH Adicionales (Líder Mobile AI, Especialista en Visión e Ing. de Procesos).',
    draft: `A.4 SITUACIÓN ACTUAL Y C.1 MODELO DE NEGOCIO B2B:
- Oferta Actual: Botines de seguridad industrial dieléctricos y con puntera de acero para contratistas mineros del sur.
- Mercado Potencial C.1.1: 420 MYPEs en Arequipa y 3,800 a nivel nacional (Trujillo, Lima, Huancayo).
- Modelo de Ingresos C.1.6: SaaS B2B híbrido: Plan Taller (freemium 15 escaneos), Plan Planta Pro (S/ 149/mes por estación de corte), Plan Corporativo (S/ 390/mes multi-planta).
- Proyección a 3 Años: Año 1: 45 talleres (S/ 80,460) | Año 2: 180 talleres (S/ 321,840) | Año 3: 450 talleres (S/ 804,600).

C.7 EQUIPO TÉCNICO ASIGNADO:
1. Coordinador General: Ing. Carlos Alberto Mamani Quispe (100% dedicación, planilla Calzasur, 8 años en planta).
2. Coordinadora Administrativa: Lic. Valeria Sofía Flores Condori (100% dedicación, planilla Calzasur).
3. Recursos Humanos Adicionales: Líder Técnico Mobile & Edge AI (100%), Especialista en Visión Computacional (80%), Ingeniero de Procesos de Calzado (50%). Todos con dedicación >= 50%.`,
  },
  {
    id: 'agente-5-verde-pitch',
    name: 'Agente 5: Impacto Verde, Pitch y Comité',
    weight_label: 'Bloques A.6, C.2, C.6, C.9, C.10 · 10% + Comité',
    score: 3.4,
    max_chars: 3500,
    sort_order: 5,
    diagnosis:
      'Excelente justificación de economía circular (4.2 ton de residuos de cromo mitigados), pero el enlace del video pitch (C.2.1) figura pendiente de grabación.',
    gap: 'Falta estructurar y grabar el Video Pitch de máximo 3 minutos (180 segundos) presentado por el equipo técnico sin contraseñas, cubriendo problema, solución, tracción y pedido RNR.',
    draft: `C.6 IMPACTOS, C.9 SOSTENIBILIDAD AMBIENTAL Y C.10 PROPIEDAD INTELECTUAL:
- Aporte Circular C.9: Reducción de 10.4 puntos porcentuales de merma de cuero curtido al cromo, evitando el desecho de 4.2 toneladas anuales de residuos peligrosos por cada 10 talleres.
- Alineación PDE: Alineado al Área Transversal "Arequipa verde, resiliente y sostenible" y medidas NDC de mitigación industrial.
- Propiedad Intelectual C.10: Protección mediante secreto industrial para el algoritmo de nesting 2D y registro de software ante INDECOPI.

C.2 VIDEO PITCH DE PRESENTACIÓN (3 MINUTOS):
- Estado: Enlace pendiente de grabación en plataforma abierta/oculta (YouTube/Vimeo).
- Requisitos Bases: Presentado por miembro del equipo técnico, duración máxima de 3:00 min, fecha visible de carga anterior al 12/11/2026.`,
  },
];

export const DEFAULT_SOURCES: { kind: SourceKind; name: string; note: string }[] = [
  {
    kind: 'normativa',
    name: 'Bases_Concurso_Innovacion_Empresarial.pdf',
    note: 'Bases oficiales del concurso Innovación Empresarial. Subsidio RNR hasta S/ 195,000.',
  },
  {
    kind: 'normativa',
    name: 'Anexos_Oficiales_Innovacion_Empresarial.pdf',
    note: 'Requisitos legales Anexo 2, Anexo 3 de gastos elegibles y no elegibles, y Anexo 4.',
  },
  {
    kind: 'normativa',
    name: 'Formulario_Oficial_Postulacion_Concurso.pdf',
    note: 'Formulario oficial de postulación del concurso con estructura completa de Bloques A a E.',
  },
  {
    kind: 'proyecto',
    name: 'Presupuesto_SuelaTech_IA.csv',
    note: 'Estructura financiera detallada con 12 partidas de gasto para Calzasur (con partidas observadas).',
  },
  {
    kind: 'proyecto',
    name: 'Expediente_Tecnico_SuelaTech_IA.pdf',
    note: 'Memoria técnica, arquitectura React Native + TFLite y mapa de procesos.',
  },
  {
    kind: 'proyecto',
    name: 'Ficha_RUC_20609841237_Calzasur.pdf',
    note: 'Reporte SUNAT y declaración anual de renta 2025 (ventas auditadas S/ 642,800).',
  },
];

function toSection(row: SectionRow): Section {
  const score = Number(row.score);
  if (!Number.isFinite(score)) {
    throw new Error(`La sección "${row.name}" tiene una nota inválida.`);
  }
  return {
    id: row.id,
    name: row.name,
    weightLabel: row.weight_label,
    score,
    diagnosis: row.diagnosis,
    gap: row.gap,
    draft: row.draft,
    maxChars: row.max_chars,
    sortOrder: row.sort_order,
  };
}

function toSource(row: SourceRow): Source {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    note: row.note,
    createdAt: row.created_at,
  };
}

function getStoredOrDefaultSections(): Section[] {
  if (typeof window === 'undefined') return DEFAULT_SECTIONS.map(toSection);
  try {
    const raw = window.localStorage.getItem(SECTIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SectionRow[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(toSection);
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_SECTIONS.map(toSection);
}

function sanitizeStoredSources(sources: Source[]): Source[] {
  return sources.map((s) => {
    if (s.name.includes('Bases-Finales-PIEC1') || (s.kind === 'normativa' && s.name.toLowerCase().includes('arequipa'))) {
      return {
        ...s,
        name: 'Bases_Concurso_Innovacion_Empresarial.pdf',
        note: 'Bases oficiales del concurso Innovación Empresarial. Subsidio RNR hasta S/ 195,000.',
      };
    }
    if (s.name.includes('Anexos-finales-PIEC1')) {
      return {
        ...s,
        name: 'Anexos_Oficiales_Innovacion_Empresarial.pdf',
        note: 'Requisitos legales Anexo 2, Anexo 3 de gastos elegibles y no elegibles, y Anexo 4.',
      };
    }
    if (s.name.includes('PIEC1AQP-2-P-106-26.pdf') || s.name.includes('ProInnovate')) {
      return {
        ...s,
        name: 'Formulario_Oficial_Postulacion_Concurso.pdf',
        note: 'Formulario oficial de postulación del concurso con estructura completa de Bloques A a E.',
      };
    }
    return s;
  });
}

function getStoredOrDefaultSources(): Source[] {
  if (typeof window === 'undefined') {
    return DEFAULT_SOURCES.map((s, idx) => ({ id: `src-${idx}`, ...s, createdAt: new Date().toISOString() }));
  }
  try {
    const raw = window.localStorage.getItem(SOURCES_STORAGE_KEY) || window.localStorage.getItem('suelatech:sources:v5');
    if (raw) {
      const parsed = JSON.parse(raw) as Source[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sanitized = sanitizeStoredSources(parsed);
        window.localStorage.setItem(SOURCES_STORAGE_KEY, JSON.stringify(sanitized));
        return sanitized;
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_SOURCES.map((s, idx) => ({ id: `src-${idx}`, ...s, createdAt: new Date().toISOString() }));
}

export async function fetchSections(): Promise<Section[]> {
  try {
    const { data, error } = await supabase
      .from('sections')
      .select(SECTION_COLUMNS)
      .order('sort_order', { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped = (data as SectionRow[]).map(toSection);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(data));
      }
      return mapped;
    }
  } catch {
    // Supabase no configurado o sin conexión: fallback a localStorage
  }
  return getStoredOrDefaultSections();
}

export async function fetchSources(): Promise<Source[]> {
  try {
    const { data, error } = await supabase
      .from('sources')
      .select(SOURCE_COLUMNS)
      .order('created_at', { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped = (data as SourceRow[]).map(toSource);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SOURCES_STORAGE_KEY, JSON.stringify(mapped));
      }
      return mapped;
    }
  } catch {
    // Supabase no configurado o sin conexión: fallback a localStorage
  }
  return getStoredOrDefaultSources();
}

export async function updateSection(id: string, updates: UpdateSectionInput): Promise<void> {
  // 1. Actualizar siempre en localStorage para respuesta instantánea (0ms)
  if (typeof window !== 'undefined') {
    const current = getStoredOrDefaultSections();
    const updated = current.map((s) => (s.id === id ? { ...s, ...updates } : s));
    const asRows: SectionRow[] = updated.map((s) => ({
      id: s.id,
      name: s.name,
      weight_label: s.weightLabel,
      score: s.score,
      diagnosis: s.diagnosis,
      gap: s.gap,
      draft: s.draft,
      max_chars: s.maxChars,
      sort_order: s.sortOrder,
    }));
    window.localStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(asRows));
  }

  // 2. Intentar sync con Supabase en segundo plano
  try {
    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (updates.draft !== undefined) payload.draft = updates.draft;
    if (updates.score !== undefined) payload.score = updates.score;
    if (updates.diagnosis !== undefined) payload.diagnosis = updates.diagnosis;
    if (updates.gap !== undefined) payload.gap = updates.gap;

    await supabase.from('sections').update(payload).eq('id', id);
  } catch {
    // Modo local / offline
  }
}

export async function saveSectionDraft(id: string, draft: string): Promise<void> {
  return updateSection(id, { draft });
}

export async function createSource(input: NewSourceInput): Promise<Source> {
  const newSource: Source = {
    id: `src-${Date.now()}`,
    kind: input.kind,
    name: input.name,
    note: input.note,
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const current = getStoredOrDefaultSources();
    window.localStorage.setItem(SOURCES_STORAGE_KEY, JSON.stringify([...current, newSource]));
  }

  try {
    await supabase.from('sources').insert({ kind: input.kind, name: input.name, note: input.note });
  } catch {
    // Modo local / offline
  }

  return newSource;
}

export async function resetDemoData(): Promise<void> {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(DEFAULT_SECTIONS));
    const mappedSources = DEFAULT_SOURCES.map((s, idx) => ({ id: `src-${idx}`, ...s, createdAt: new Date().toISOString() }));
    window.localStorage.setItem(SOURCES_STORAGE_KEY, JSON.stringify(mappedSources));
  }

  try {
    await supabase.from('sections').delete().neq('id', 'dummy');
    await supabase.from('sections').insert(DEFAULT_SECTIONS);
    await supabase.from('sources').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('sources').insert(DEFAULT_SOURCES);
  } catch {
    // Modo local / offline
  }
}
