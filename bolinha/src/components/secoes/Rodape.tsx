import { Info, Phone } from 'lucide-react';
import { navegacao } from '@/content/navegacao';
import { IconeInstagram } from '@/components/Icones';
import { Logo } from '@/components/Logo';
import { galeriaTemFotosReais } from '@/content/fotos';
import { enderecoCompleto, site } from '@/content/site';
import { linkRota, linkTelefone } from '@/lib/contato';
import { formatarTurno } from '@/lib/horarios';

export function Rodape() {
  return (
    <footer className="em-fundo-escuro bg-cafe-950 pt-16 pb-28 text-creme/85 sm:pb-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo claro />
          <p className="mt-4 text-sm leading-relaxed">Consumo no local e delivery em {site.cidade} – {site.estado}.</p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-creme">Endereço</h2>
          <address className="mt-3 text-sm leading-relaxed not-italic">
            <a href={linkRota} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-mostarda-300 hover:underline">
              {enderecoCompleto}
              <span className="sr-only"> (ver rota no Google Maps, abre em nova aba)</span>
            </a>
          </address>
          <h2 className="mt-6 font-display text-lg font-semibold text-creme">Horários</h2>
          <p className="mt-3 text-sm leading-relaxed">
            {site.horarios.dias}
            <br />
            {site.horarios.turnos.map(formatarTurno).join(' · ')}
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-creme">Contato</h2>
          <ul className="mt-3 space-y-3 text-sm">
            <li>
              <a href={linkTelefone} className="inline-flex items-center gap-2 whitespace-nowrap hover:text-mostarda-300">
                <Phone className="size-4" aria-hidden="true" />
                {site.telefone}
              </a>
              <span className="block pl-6 text-creme/65">Telefone e WhatsApp</span>
            </li>
            <li>
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-mostarda-300">
                <IconeInstagram className="size-4" />@{site.instagram.usuario}
                <span className="sr-only">(Instagram, abre em nova aba)</span>
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="font-display text-lg font-semibold text-creme">Navegação</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm lg:grid-cols-1">
            {navegacao.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="hover:text-mostarda-300">
                  {n.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
        <p className="flex gap-2 border-t border-white/10 pt-6 text-xs leading-relaxed text-creme/65">
          <Info className="size-4 shrink-0" aria-hidden="true" />
          <span>
            Itens, preços e disponibilidade devem ser confirmados pelo WhatsApp. O pedido só é confirmado após a resposta do
            estabelecimento.{!galeriaTemFotosReais && ' Imagens meramente ilustrativas.'}
          </span>
        </p>
        <p className="mt-3 text-xs text-creme/65">
          © {new Date().getFullYear()} {site.nome}
        </p>
      </div>
    </footer>
  );
}
