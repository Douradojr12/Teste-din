import Link from 'next/link';
import { cn } from './cn';

/** Logotipo tipográfico: "garfo" serifado em itálico + "leve" sem serifa, com o ponto em verde-limão. */
export function Logo({ className, light = false, href = '/' }: { className?: string; light?: boolean; href?: string }) {
  return (
    <Link href={href} aria-label="Garfo Leve — página inicial" className={cn('group inline-flex items-baseline gap-0.5 leading-none', className)}>
      <span className={cn('font-display text-[1.55rem] font-semibold italic', light ? 'text-cream' : 'text-forest-900')}>garfo</span>
      <span className={cn('text-[1.4rem] font-extrabold tracking-tight', light ? 'text-lime-400' : 'text-forest-600')}>leve</span>
      <span className="ml-0.5 inline-block size-2 translate-y-[-1px] rounded-full bg-lime-400 transition-transform duration-300 group-hover:scale-150" />
    </Link>
  );
}

export const SLOGAN = 'Saudável no ponto do seu paladar.';
