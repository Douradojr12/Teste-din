import { Foto } from '@/components/Foto';
import { IconeWhatsApp } from '@/components/Icones';
import { fotoDestaque } from '@/content/fotos';
import { site } from '@/content/site';
import { linkWhatsApp } from '@/lib/contato';
import { formatarTurno } from '@/lib/horarios';

export function Abertura() {
  const atendimento = [site.atendimento.noLocal && 'Consumo no local', site.atendimento.delivery && 'delivery']
    .filter(Boolean)
    .join(' e ');
  const turnos = site.horarios.turnos.map(formatarTurno).join(' e das ');

  return (
    <section id="inicio" aria-labelledby="titulo-inicio">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-16 sm:px-6 md:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-16 lg:pb-24">
        <div className="max-w-xl">
          <h1
            id="titulo-inicio"
            className="font-display text-[2.85rem] leading-[0.98] font-bold text-cafe-900 sm:text-6xl lg:text-[4.4rem]"
          >
            Seu próximo lanche favorito está aqui.
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-cafe-700 sm:text-xl">
            O <strong className="text-cafe-900">{site.nome}</strong> fica em {site.cidade} – {site.estado}, na{' '}
            {site.endereco.logradouro}. Venha comer com a gente ou peça pelo WhatsApp e receba em casa.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="btn-zap text-lg">
              <IconeWhatsApp className="size-6" />
              Pedir pelo WhatsApp
              <span className="sr-only">(abre em nova aba)</span>
            </a>
            <a href="#cardapio" className="btn-claro text-lg">
              Ver cardápio
            </a>
          </div>

          <p className="mt-8 border-t border-linha pt-5 text-base leading-relaxed text-cafe-700">
            {atendimento}. {site.horarios.dias}, das {turnos}.
          </p>
        </div>

        {/* Foto de destaque — substitua por uma foto real em imagens/destaque.jpg */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-massa">
          <Foto
            foto={fotoDestaque}
            prioridade
            sizes="(min-width: 1024px) 540px, 100vw"
            className="size-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
