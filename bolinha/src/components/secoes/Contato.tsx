import { Phone } from 'lucide-react';
import { IconeInstagram, IconeWhatsApp } from '@/components/Icones';
import { site } from '@/content/site';
import { linkTelefone, linkWhatsApp } from '@/lib/contato';

export function Contato() {
  return (
    <section id="contato" aria-labelledby="titulo-contato" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          data-revelar
          className="em-fundo-escuro relative overflow-hidden rounded-[2.5rem] bg-ketchup-600 px-6 py-12 text-white shadow-alta sm:px-12 sm:py-16"
        >
          <div aria-hidden="true" className="bolinhas absolute inset-0 text-white/10" />
          <div aria-hidden="true" className="absolute -right-24 -bottom-24 hidden size-80 rounded-full bg-mostarda-400/90 md:block" />
          <div aria-hidden="true" className="absolute -right-10 -bottom-10 hidden size-40 rounded-full border-[14px] border-dotted border-ketchup-600/50 md:block" />

          <div className="relative max-w-3xl">
            <span className="etiqueta bg-white/15 text-white">Contato</span>
            <h2 id="titulo-contato" className="mt-4 font-display text-4xl leading-[1.02] font-bold sm:text-6xl">
              Bateu a fome? Chama no WhatsApp.
            </h2>
            <p className="mt-5 text-lg text-white/90">
              Faça seu pedido, consulte o cardápio e os preços ou tire suas dúvidas. O pedido é confirmado na resposta do Bolinha.
            </p>

            <div className="mt-9 grid gap-3 sm:flex sm:flex-wrap">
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
                <span className="sm:hidden">Siga no Instagram</span>
                <span className="hidden sm:inline">@{site.instagram.usuario}</span>
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
