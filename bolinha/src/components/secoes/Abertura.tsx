import { Bike, CalendarDays, Store, UtensilsCrossed } from 'lucide-react';
import { Foto } from '@/components/Foto';
import { IconeWhatsApp } from '@/components/Icones';
import { StatusAberto } from '@/components/StatusAberto';
import { fotoDestaque } from '@/content/fotos';
import { site } from '@/content/site';
import { linkWhatsApp } from '@/lib/contato';

export function Abertura() {
  return (
    <section id="inicio" aria-labelledby="titulo-inicio" className="relative -mt-[4.5rem] overflow-hidden pt-[4.5rem]">
      {/* Fundo com bolinhas */}
      <div
        aria-hidden="true"
        className="bolinhas absolute inset-0 text-ketchup-600/[0.09] [mask-image:radial-gradient(ellipse_at_70%_30%,black_10%,transparent_70%)]"
      />
      <div aria-hidden="true" className="absolute -top-40 -right-40 size-[34rem] rounded-full bg-mostarda-300/35 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-16 sm:px-6 md:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pt-16 lg:pb-24">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusAberto />
            <span className="etiqueta">
              {site.cidade} – {site.estado}
            </span>
          </div>

          <h1
            id="titulo-inicio"
            className="mt-5 font-display text-[2.85rem] leading-[0.98] font-bold text-cafe-900 sm:text-6xl lg:text-[4.4rem]"
          >
            Seu próximo{' '}
            <span className="relative inline-block text-ketchup-600">
              lanche favorito
              <svg
                aria-hidden="true"
                viewBox="0 0 300 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-3 w-full text-mostarda-400"
              >
                <path d="M3 10C60 3 140 2 297 7" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>{' '}
            está aqui.
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-cafe-700 sm:text-xl">
            O <strong className="text-cafe-900">{site.nome}</strong> fica em {site.cidade}, na {site.endereco.logradouro}.
            Venha comer com a gente ou peça pelo WhatsApp e receba em casa.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="btn-zap text-lg">
              <IconeWhatsApp className="size-6" />
              Pedir pelo WhatsApp
              <span className="sr-only">(abre em nova aba)</span>
            </a>
            <a href="#cardapio" className="btn-claro text-lg">
              <UtensilsCrossed className="size-5" aria-hidden="true" />
              Ver cardápio
            </a>
          </div>

          <ul className="mt-9 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Formas de atendimento">
            {[
              { Icone: Store, t: 'Consumo no local', mostrar: site.atendimento.noLocal },
              { Icone: Bike, t: 'Delivery', mostrar: site.atendimento.delivery },
              { Icone: CalendarDays, t: site.horarios.dias, mostrar: true },
            ]
              .filter((i) => i.mostrar)
              .map(({ Icone, t }) => (
                <li
                  key={t}
                  className="flex flex-col items-start gap-2 rounded-3xl bg-papel/80 p-3 text-sm leading-tight font-bold text-cafe-800 shadow-suave sm:flex-row sm:items-center sm:p-4"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mostarda-100 text-ketchup-600">
                    <Icone className="size-5" aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
          </ul>
        </div>

        {/* Foto de destaque — substitua por uma foto real em imagens/destaque.jpg */}
        <div className="relative mx-auto w-full max-w-[30rem] lg:max-w-none">
          <div aria-hidden="true" className="absolute inset-[6%] rounded-full bg-mostarda-400" />
          <div
            aria-hidden="true"
            className="bolinhas absolute inset-0 rounded-full text-ketchup-600/30 [mask-image:radial-gradient(circle,transparent_55%,black_56%,black_70%,transparent_71%)]"
          />
          <div className="relative mx-auto aspect-square w-[86%] translate-y-[7%] overflow-hidden rounded-full border-[10px] border-papel shadow-alta">
            <Foto
              foto={fotoDestaque}
              prioridade
              sizes="(min-width: 1024px) 520px, 86vw"
              className="size-full scale-[1.12] object-cover"
              selo={false}
            />
          </div>
          {fotoDestaque.provisoria && (
            <p className="absolute right-[8%] bottom-0 rounded-full bg-cafe-950/80 px-3 py-1 text-xs font-semibold text-white">
              Imagem ilustrativa
            </p>
          )}
          <div
            aria-hidden="true"
            style={{ '--giro': '-8deg' } as React.CSSProperties}
            className="absolute top-[8%] -left-1 animate-flutuar rounded-2xl bg-ketchup-600 px-4 py-2 font-display text-lg font-semibold text-white shadow-alta sm:left-0"
          >
            Bateu a fome?
          </div>
          <div
            aria-hidden="true"
            style={{ '--giro': '6deg', animationDelay: '-3s' } as React.CSSProperties}
            className="absolute right-0 bottom-[16%] animate-flutuar rounded-2xl bg-papel px-4 py-2 font-display text-lg font-semibold text-cafe-900 shadow-alta"
          >
            Chama no zap! 📲
          </div>
        </div>
      </div>

      {/* Borda ondulada */}
      <svg aria-hidden="true" viewBox="0 0 1440 40" preserveAspectRatio="none" className="relative block h-6 w-full text-papel sm:h-10">
        <path d="M0 40V20C120 2 240 2 360 20s240 18 360 0 240-18 360 0 240 18 360 0v20z" fill="currentColor" />
      </svg>
    </section>
  );
}
