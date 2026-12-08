'use client';
import { Bot, CalendarDays, Heart, Home, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../ui/cn';

const ITEMS = [
  { href: '/painel', label: 'Início', icon: Home },
  { href: '/receitas', label: 'Receitas', icon: Search },
  { href: '/planejamento', label: 'Semana', icon: CalendarDays },
  { href: '/favoritos', label: 'Favoritos', icon: Heart },
  { href: '/assistente', label: 'Assistente', icon: Bot },
];

/** Barra inferior no celular, só para assinantes. */
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden print:hidden" aria-label="Navegação do app">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <li key={href}>
              <Link href={href} className={cn('flex flex-col items-center gap-0.5 py-2.5 text-[0.7rem] font-semibold transition', active ? 'text-forest-800' : 'text-muted')}>
                <Icon className={cn('size-5 transition-transform', active && 'scale-110')} strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
