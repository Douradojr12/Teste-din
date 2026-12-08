import { cn } from '../ui/cn';

/** Abaixo de 40% o número confunde mais do que ajuda: a receita já passou pelos filtros de segurança, só combina pouco com as preferências. */
export function compatLabel(score: number) {
  return score >= 40 ? `${score}% compatível` : 'Sem conflitos com seu perfil';
}

export function CompatibilityBadge({ score, className, large }: { score: number; className?: string; large?: boolean }) {
  const tone = score >= 85 ? 'bg-lime-400 text-forest-950' : score >= 65 ? 'bg-paper/95 text-forest-900' : 'bg-honey-100 text-cacao-600';
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full font-bold shadow-soft backdrop-blur', large ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs', tone, className)}
      title="Compatibilidade calculada a partir das suas preferências"
    >
      {compatLabel(score)}
    </span>
  );
}
