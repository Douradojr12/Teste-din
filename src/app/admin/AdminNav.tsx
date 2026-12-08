'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/components/ui/cn';

const ITEMS = [
  ['/admin', 'Métricas'],
  ['/admin/receitas', 'Receitas'],
  ['/admin/ingredientes', 'Ingredientes e preços'],
  ['/admin/categorias', 'Categorias'],
  ['/admin/destaques', 'Destaques da home'],
  ['/admin/usuarios', 'Usuários'],
  ['/admin/assinaturas', 'Assinaturas'],
  ['/admin/pagamentos', 'Pagamentos'],
  ['/admin/planos', 'Planos'],
  ['/admin/avaliacoes', 'Avaliações'],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible" aria-label="Administração">
      {ITEMS.map(([href, label]) => {
        const active = href === '/admin' ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} className={cn('shrink-0 rounded-xl px-3 py-2 text-sm font-medium transition', active ? 'bg-forest-900 text-cream' : 'text-ink hover:bg-forest-50')}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
