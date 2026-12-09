import { Phone } from 'lucide-react';
import { IconeInstagram, IconeWhatsApp } from '@/components/Icones';
import { site } from '@/content/site';
import { linkTelefone, linkWhatsApp } from '@/lib/contato';

export function Contato() {
  return (
    <section id="contato" aria-labelledby="titulo-contato" className="em-fundo-escuro bg-ketchup-600 py-20 text-white sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6" data-revelar>
        <h2 id="titulo-contato" className="font-display text-4xl leading-[1.05] font-bold sm:text-5xl">
          Contato
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-white/90">
          Faça seu pedido, consulte o cardápio e os preços ou tire suas dúvidas pelo WhatsApp. O pedido é confirmado na
          resposta do Bolinha.
        </p>

        <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
          <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="btn-mostarda text-lg">
            <IconeWhatsApp className="size-6" />
            Pedir pelo WhatsApp
            <span className="sr-only">(abre em nova aba)</span>
          </a>
          <a href={linkTelefone} className="btn-vazado-claro text-lg">
            <Phone className="size-5" aria-hidden="true" />
            <span className="sr-only">Ligar para </span>
            {site.telefone}
          </a>
          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn-vazado-claro text-lg">
            <IconeInstagram />
            <span className="sm:hidden">Instagram</span>
            <span className="hidden sm:inline">@{site.instagram.usuario}</span>
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
