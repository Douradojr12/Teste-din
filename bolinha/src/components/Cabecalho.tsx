'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { Logo } from './Logo';
import { IconeInstagram, IconeWhatsApp } from './Icones';
import { linkTelefone, linkWhatsApp } from '@/lib/contato';
import { navegacao } from '@/content/navegacao';
import { site } from '@/content/site';


export function Cabecalho() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 12);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  // Menu do celular: Esc fecha, foco vai para o primeiro link, rolagem do fundo trava.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener('keydown', aoTeclar);
    document.body.style.overflow = 'hidden';
    painelRef.current?.querySelector<HTMLElement>('a')?.focus();
    const fecharSeDesktop = () => window.innerWidth >= 1024 && setAberto(false);
    window.addEventListener('resize', fecharSeDesktop);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      window.removeEventListener('resize', fecharSeDesktop);
      document.body.style.overflow = '';
    };
  }, [aberto]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        rolou || aberto ? 'bg-creme/90 shadow-[0_6px_24px_-14px_rgb(43_23_16/0.35)] backdrop-blur-md' : 'bg-creme/0'
      }`}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-cafe-900 focus:px-5 focus:py-3 focus:font-bold focus:text-white"
      >
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#inicio" className="rounded-full" aria-label={`${site.nome} — ir para o início`}>
          <Logo />
        </a>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navegacao.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="relative rounded-full px-4 py-2 font-semibold text-cafe-800 transition hover:bg-massa/70 hover:text-ketchup-700"
                >
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-zap hidden min-h-11 px-5 text-[0.95rem] sm:inline-flex"
          >
            <IconeWhatsApp />
            Pedir pelo WhatsApp
            <span className="sr-only">(abre em nova aba)</span>
          </a>
          <button
            ref={botaoRef}
            type="button"
            onClick={() => setAberto((a) => !a)}
            aria-expanded={aberto}
            aria-controls="menu-celular"
            className="grid size-12 place-items-center rounded-full bg-papel text-cafe-900 shadow-suave transition hover:bg-massa lg:hidden"
          >
            {aberto ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
            <span className="sr-only">{aberto ? 'Fechar menu' : 'Abrir menu'}</span>
          </button>
        </div>
      </div>

      {/* Menu do celular */}
      <div
        id="menu-celular"
        ref={painelRef}
        hidden={!aberto}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-linha bg-creme px-4 pt-4 pb-10 lg:hidden"
      >
        <nav aria-label="Menu do celular">
          <ul className="flex flex-col">
            {navegacao.map((n, i) => (
              <li key={n.href} className="animate-pop" style={{ animationDelay: `${i * 40}ms` }}>
                <a
                  href={n.href}
                  onClick={() => setAberto(false)}
                  className="flex items-center justify-between rounded-2xl px-3 py-4 font-display text-2xl font-semibold text-cafe-900 transition hover:bg-massa/70"
                >
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 grid gap-3">
          <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="btn-zap w-full text-lg">
            <IconeWhatsApp className="size-6" />
            Pedir pelo WhatsApp
            <span className="sr-only">(abre em nova aba)</span>
          </a>
          <a href={linkTelefone} className="btn-claro w-full">
            <Phone className="size-5" aria-hidden="true" />
            Ligar: {site.telefone}
          </a>
          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn-claro w-full">
            <IconeInstagram />
            @{site.instagram.usuario}
            <span className="sr-only">(Instagram, abre em nova aba)</span>
          </a>
        </div>
      </div>
    </header>
  );
}
