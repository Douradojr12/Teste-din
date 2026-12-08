'use client';
import { ChevronDown, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { buttonClass } from '../ui/Button';
import { cn } from '../ui/cn';
import { Logo } from '../ui/Logo';
import { MEMBER_MORE, MEMBER_NAV, PUBLIC_NAV } from './nav';

export interface HeaderViewer {
  name: string;
  isAdmin: boolean;
  isSubscriber: boolean;
}

export function HeaderClient({ viewer, signOut }: { viewer: HeaderViewer | null; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  // Fecha menus ao trocar de página (ajuste de estado durante a renderização, sem efeito)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setMenu(false);
  }
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const member = viewer?.isSubscriber;
  const nav = member ? MEMBER_NAV : PUBLIC_NAV;
  const isActive = (href: string) => !href.includes('#') && (pathname === href || pathname.startsWith(href + '/'));
  const initials = viewer?.name.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') ?? '';

  return (
    <header className={cn('sticky top-0 z-50 transition-all duration-300', scrolled ? 'border-b border-line/70 bg-cream/85 backdrop-blur-xl' : 'bg-transparent')}>
      <div className="container-page flex h-16 items-center gap-6 md:h-[4.5rem]">
        <Logo href={member ? '/painel' : '/'} />
        <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Principal">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={cn('rounded-full px-3.5 py-2 text-[0.92rem] font-medium transition', isActive(n.href) ? 'bg-forest-100 text-forest-900' : 'text-muted hover:text-forest-900')}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {!viewer && (
            <>
              <Link href="/entrar" className={buttonClass('ghost', 'sm', 'hidden sm:inline-flex')}>Entrar</Link>
              <Link href="/cadastro" className={buttonClass('primary', 'sm')}>Assinar</Link>
            </>
          )}
          {viewer && !viewer.isSubscriber && (
            <Link href="/assinar" className={buttonClass('lime', 'sm', 'hidden sm:inline-flex')}>Ativar assinatura</Link>
          )}
          {viewer && (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-1.5 rounded-full border border-line bg-paper py-1 pl-1 pr-2.5 transition hover:border-forest-600/40" aria-expanded={menu} aria-haspopup="menu">
                <span className="grid size-8 place-items-center rounded-full bg-forest-900 text-xs font-bold text-lime-400">{initials}</span>
                <ChevronDown className="size-4 text-muted" />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-64 animate-pop overflow-hidden rounded-2xl border border-line bg-paper p-1.5 shadow-lift">
                  <p className="truncate px-3 pb-2 pt-2 text-sm font-semibold text-forest-950">{viewer.name}</p>
                  {(member ? MEMBER_MORE : [{ href: '/assinar', label: 'Planos e assinatura' }, { href: '/conta', label: 'Minha conta' }]).map((m) => (
                    <Link key={m.href} href={m.href} role="menuitem" className="block rounded-xl px-3 py-2 text-sm text-ink hover:bg-forest-50">{m.label}</Link>
                  ))}
                  {viewer.isAdmin && (
                    <Link href="/admin" role="menuitem" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-forest-800 hover:bg-forest-50"><ShieldCheck className="size-4" />Painel administrativo</Link>
                  )}
                  <form action={signOut} className="mt-1 border-t border-line pt-1">
                    <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-tomato-500 hover:bg-tomato-100"><LogOut className="size-4" />Sair</button>
                  </form>
                </div>
              )}
            </div>
          )}
          <button className="grid size-10 place-items-center rounded-full text-forest-900 hover:bg-forest-100 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="container-page animate-fade-in border-t border-line bg-cream pb-5 pt-3 lg:hidden" aria-label="Menu móvel">
          {[...nav, ...(member ? MEMBER_MORE : [])].map((n) => (
            <Link key={n.href} href={n.href} className={cn('block rounded-xl px-3 py-2.5 font-medium', isActive(n.href) ? 'bg-forest-100 text-forest-900' : 'text-ink')}>{n.label}</Link>
          ))}
          {!viewer && <Link href="/entrar" className="block rounded-xl px-3 py-2.5 font-medium">Entrar</Link>}
        </nav>
      )}
    </header>
  );
}
