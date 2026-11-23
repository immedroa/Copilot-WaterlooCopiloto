import { COPILOT_ADVICE, type AuditCheckItem, type SubsectionAudit } from '@/lib/copilotAdvice';
import type { Section, Source } from '@/types/workspace';

export interface RubricDimension {
  id: string;
  label: string;
  weight: string;
  score: number; // 0 to 5
  maxScore: number;
  feedback: string;
}

export interface LiveEvaluationResult {
  computedScore: number;
  subsections: SubsectionAudit[];
  checklist: AuditCheckItem[];
  rubric: RubricDimension[];
  missingCount: number;
  documentedCount: number;
  totalSubsections: number;
  completionPct: number;
  diagnosis: string;
  gap: string;
}

function hasSourceFile(sources: Source[], keywordOrFile?: string): boolean {
  if (!keywordOrFile) return false;
  const kw = keywordOrFile.toLowerCase();
  return sources.some(
    (s) =>
      s.name.toLowerCase().includes(kw) ||
      s.note.toLowerCase().includes(kw) ||
      kw.split('_').some((part) => part.length > 4 && s.name.toLowerCase().includes(part)),
  );
}

export function evaluateSectionLive(
  section: Section,
  sources: Source[],
  customDraft?: string,
): LiveEvaluationResult {
  const draft = (customDraft ?? section.draft).toLowerCase();
  const advice = COPILOT_ADVICE[section.id];

  if (!advice) {
    return {
      computedScore: section.score,
      subsections: [],
      checklist: [],
      rubric: [],
      missingCount: 0,
      documentedCount: 0,
      totalSubsections: 0,
      completionPct: 100,
      diagnosis: section.diagnosis,
      gap: section.gap,
    };
  }

  const isOptimizedScore = section.score >= advice.projectedScore - 0.15;

  // 1. Evaluar dinámicamente cada subsección según el contenido del borrador y los archivos en Fuentes
  const dynamicSubsections: SubsectionAudit[] = advice.subsections.map((sub) => {
    if (sub.status === 'documentado') return sub;

    let nowDocumented = isOptimizedScore;

    // Reglas semánticas por código de subsección
    if (sub.code === 'E.1.1') {
      nowDocumented =
        nowDocumented ||
        draft.includes('formato i') ||
        draft.includes('representante legal') ||
        hasSourceFile(sources, 'formato_i');
    } else if (sub.code === 'B.2.5') {
      nowDocumented =
        nowDocumented ||
        draft.includes('map@50') ||
        draft.includes('91.4%') ||
        draft.includes('packing') ||
        draft.includes('aruco');
    } else if (sub.code === 'C.8.1') {
      nowDocumented =
        nowDocumented ||
        (draft.includes('trl 4') && draft.includes('trl 6') && draft.includes('91.4%')) ||
        hasSourceFile(sources, 'calculadora_trl');
    } else if (sub.code.startsWith('C.5.1')) {
      nowDocumented =
        nowDocumented ||
        draft.includes('esquemas') ||
        draft.includes('aruco') ||
        hasSourceFile(sources, 'plan_metodologico');
    } else if (sub.code.startsWith('D.1')) {
      nowDocumented =
        nowDocumented ||
        draft.includes('15,254') ||
        draft.includes('7.8%') ||
        draft.includes('citeccal') ||
        draft.includes('retiró la máquina') ||
        draft.includes('igv segregado');
    } else if (sub.code === 'Carta Fianza') {
      nowDocumented =
        nowDocumented ||
        draft.includes('carta fianza') ||
        draft.includes('s/ 5,000') ||
        draft.includes('santa maría') ||
        draft.includes('ucsm');
    } else if (sub.code.includes('CVs')) {
      nowDocumented =
        nowDocumented ||
        draft.includes('formato ii') ||
        draft.includes('formato iii') ||
        hasSourceFile(sources, 'cvs_equipo');
    } else if (sub.code === 'C.2.1') {
      nowDocumented =
        nowDocumented ||
        draft.includes('youtu.be') ||
        draft.includes('youtube.com') ||
        draft.includes('vimeo.com') ||
        draft.includes('2:54') ||
        hasSourceFile(sources, 'video_pitch');
    }

    if (nowDocumented) {
      return {
        ...sub,
        status: 'documentado',
        note: `${sub.note} (✓ Verificado por Agente IA)`,
      };
    }

    return sub;
  });

  // 2. Evaluar dinámicamente el Checklist Normativo
  const dynamicChecklist: AuditCheckItem[] = advice.checklist.map((item) => {
    if (item.passed) return item;

    let passedNow = isOptimizedScore;

    if (item.id === 'm2') {
      passedNow = passedNow || draft.includes('91.4%') || draft.includes('map@50') || draft.includes('150 planchas');
    } else if (item.id === 'm3') {
      passedNow = passedNow || draft.includes('trl 6') && (draft.includes('91.4%') || hasSourceFile(sources, 'calculadora_trl'));
    } else if (item.id === 'p1' || item.id === 'p2') {
      passedNow = passedNow || draft.includes('7.8%') || draft.includes('15,254') || draft.includes('retiró la máquina');
    } else if (item.id === 'p3') {
      passedNow = passedNow || draft.includes('2,745') || draft.includes('igv') && draft.includes('monetario');
    } else if (item.id === 'p4') {
      passedNow = passedNow || draft.includes('citeccal') || draft.includes('canceló la publicidad') || draft.includes('ensayos');
    } else if (item.id === 'me3') {
      passedNow = passedNow || draft.includes('formato ii') || draft.includes('formato iii') || hasSourceFile(sources, 'cvs_equipo');
    } else if (item.id === 'v1') {
      passedNow = passedNow || draft.includes('youtu.be') || draft.includes('youtube') || draft.includes('2:54');
    }

    if (passedNow) {
      return {
        ...item,
        passed: true,
        severity: 'success',
        detail: `${item.detail} — ¡Subsanado y verificado!`,
      };
    }
    return item;
  });

  const documentedCount = dynamicSubsections.filter((s) => s.status === 'documentado').length;
  const totalSubsections = dynamicSubsections.length;
  const missingCount = totalSubsections - documentedCount;
  const completionPct =
    totalSubsections > 0 ? Math.round((documentedCount / totalSubsections) * 100) : 100;

  // 3. Calcular Score Dinámico basado en evidencias presentes en el borrador
  let computedScore = section.score;
  const passedChecks = dynamicChecklist.filter((c) => c.passed).length;
  const totalChecks = dynamicChecklist.length;

  if (section.id === 'agente-1-legal') {
    const hasFormatoI = draft.includes('formato i') || hasSourceFile(sources, 'formato_i');
    computedScore = hasFormatoI ? 5.0 : Math.max(section.score, 4.8);
  } else if (section.id === 'agente-2-merito') {
    let base = 2.6;
    if (draft.includes('91.4%') || draft.includes('map@50') || draft.includes('150 planchas')) base += 1.0;
    if (draft.includes('cartas de intención') || draft.includes('río seco') || draft.includes('6 cartas')) base += 0.6;
    if (hasSourceFile(sources, 'calculadora_trl') || draft.includes('trl 6')) base += 0.2;
    computedScore = Math.min(4.8, Math.max(section.score, Math.round(base * 10) / 10));
  } else if (section.id === 'agente-3-tecnica-presupuesto') {
    let base = 1.8;
    if (draft.includes('7.8%') || draft.includes('15,254') || draft.includes('retiró la máquina')) base += 1.2;
    if (draft.includes('2,745') || (draft.includes('igv') && draft.includes('monetario'))) base += 0.8;
    if (draft.includes('citeccal') || draft.includes('20,000')) base += 0.8;
    computedScore = Math.min(4.8, Math.max(section.score, Math.round(base * 10) / 10));
  } else if (section.id === 'agente-4-mercado-equipo') {
    let base = 3.5;
    if (draft.includes('formato ii') || draft.includes('formato iii') || hasSourceFile(sources, 'cvs_equipo')) base += 0.6;
    if (draft.includes('1,500') || draft.includes('retención') || draft.includes('amortiza')) base += 0.4;
    computedScore = Math.min(4.8, Math.max(section.score, Math.round(base * 10) / 10));
  } else if (section.id === 'agente-5-verde-pitch') {
    let base = 3.4;
    if (draft.includes('youtu.be') || draft.includes('youtube') || draft.includes('2:54')) base += 0.8;
    if (draft.includes('citeccal') || draft.includes('aglomerados') || draft.includes('valorización')) base += 0.4;
    computedScore = Math.min(4.8, Math.max(section.score, Math.round(base * 10) / 10));
  }

  // 4. Construir Rúbrica de 4 Dimensiones por Sección
  const checkRatio = totalChecks > 0 ? passedChecks / totalChecks : 1;
  const subRatio = totalSubsections > 0 ? documentedCount / totalSubsections : 1;
  const lengthRatio = Math.min(1, (customDraft ?? section.draft).length / 650);

  const rubric: RubricDimension[] = [
    {
      id: 'r-normativa',
      label: 'Conformidad con Bases DER 3.0',
      weight: '30%',
      score: Math.round((2.0 + checkRatio * 3.0) * 10) / 10,
      maxScore: 5.0,
      feedback:
        checkRatio === 1
          ? 'Cumple el 100% de las directivas legales y financieras.'
          : `${passedChecks}/${totalChecks} reglas obligatorias superadas.`,
    },
    {
      id: 'r-evidencia',
      label: 'Rigor Cuantitativo y Métricas',
      weight: '30%',
      score: Math.min(5.0, Math.round(computedScore * 10) / 10),
      maxScore: 5.0,
      feedback:
        computedScore >= 4.0
          ? 'Métricas verificables y línea base de impacto bien sustentadas.'
          : 'Requiere indicadores duros (mAP, % de merma, ROI o topes).',
    },
    {
      id: 'r-completitud',
      label: 'Cobertura de Subsecciones Oficiales',
      weight: '25%',
      score: Math.round((1.5 + subRatio * 3.5) * 10) / 10,
      maxScore: 5.0,
      feedback: `${documentedCount} de ${totalSubsections} subsecciones de PIEC1AQP-2-P-106-26 documentadas.`,
    },
    {
      id: 'r-profundidad',
      label: 'Profundidad Técnica y Claridad',
      weight: '15%',
      score: Math.round((2.0 + lengthRatio * 3.0) * 10) / 10,
      maxScore: 5.0,
      feedback:
        lengthRatio >= 0.85
          ? 'Desarrollo argumental exhaustivo para los evaluadores externos.'
          : 'Amplía el desarrollo técnico en los párrafos del bloque.',
    },
  ];

  const isNowReady = computedScore >= 4.0 && missingCount === 0;

  return {
    computedScore,
    subsections: dynamicSubsections,
    checklist: dynamicChecklist,
    rubric,
    missingCount,
    documentedCount,
    totalSubsections,
    completionPct,
    diagnosis: isNowReady || computedScore >= advice.projectedScore - 0.2 ? advice.recommendedDiagnosis : section.diagnosis,
    gap: isNowReady || computedScore >= advice.projectedScore - 0.2 ? advice.recommendedGap : section.gap,
  };
}

