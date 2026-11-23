import type { Section } from '@/types/workspace';

export type SectionStatus = 'rojo' | 'amarillo' | 'verde';

export const STATUS_META: Record<
  SectionStatus,
  { label: string; text: string; border: string; panel: string; dot: string }
> = {
  rojo: {
    label: 'Bloqueado',
    text: 'text-red-300',
    border: 'border-red-500/40',
    panel: 'bg-red-950/30',
    dot: 'bg-red-500',
  },
  amarillo: {
    label: 'En refinamiento',
    text: 'text-amber-300',
    border: 'border-amber-500/40',
    panel: 'bg-amber-950/30',
    dot: 'bg-amber-400',
  },
  verde: {
    label: 'Listo',
    text: 'text-emerald-300',
    border: 'border-emerald-500/30',
    panel: 'bg-emerald-950/30',
    dot: 'bg-emerald-400',
  },
};

export function statusFromScore(score: number): SectionStatus {
  if (score < 3.0) return 'rojo';
  if (score < 4.0) return 'amarillo';
  return 'verde';
}

export interface ScoreSummary {
  score: number;
  label: string;
  isEligible: boolean;
  llaveMaestraUnlocked: boolean;
}

export function calculateGlobalScore(sections: Section[]): ScoreSummary {
  if (sections.length === 0) {
    return { score: 0, label: 'Sin datos', isEligible: false, llaveMaestraUnlocked: false };
  }

  const merito = sections.find(
    (s) => s.id === 'agente-2-merito' || s.id === 'merito-innovador',
  );
  const hasRed = sections.some((s) => statusFromScore(s.score) === 'rojo');
  const llaveMaestraUnlocked = merito ? merito.score >= 3.0 : true;

  // Si la llave maestra de Mérito Innovador está bloqueada (< 3.0), el score queda en 2.8 (No Apto)
  if (!llaveMaestraUnlocked || (merito && merito.score <= 2.6)) {
    return {
      score: 2.8,
      label: 'No Apto / Bloqueado por Llave Maestra',
      isEligible: false,
      llaveMaestraUnlocked: false,
    };
  }

  const total = sections.reduce((sum, section) => sum + section.score, 0);
  const avg = Math.round((total / sections.length) * 10) / 10;

  const isEligible = avg >= 4.0 && !hasRed;
  return {
    score: avg,
    label: isEligible ? 'Apto para Adjudicación' : 'En Evaluación Externa',
    isEligible,
    llaveMaestraUnlocked,
  };
}

export function averageScore(sections: Section[]): number {
  return calculateGlobalScore(sections).score;
}
