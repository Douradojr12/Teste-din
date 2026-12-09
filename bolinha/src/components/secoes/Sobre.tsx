import { Bike, CalendarDays, MapPin, Store } from 'lucide-react';
import { Foto } from '@/components/Foto';
import { IconeInstagram } from '@/components/Icones';
import { fotoSobre } from '@/content/fotos';
import { site } from '@/content/site';
import { formatarTurno } from '@/lib/horarios';

export function Sobre() {
  const turnos = site.horarios.turnos.map(formatarTurno).join(' e das ');
  const destaques = [
    { Icone: Store, t: 'Consumo no local', d: 'Venha comer com a gente.', mostrar: site.atendimento.noLocal },
    { Icone: Bike, t: 'Delivery', d: 'Peça pelo WhatsApp.', mostrar: site.atendimento.delivery },
    { Icone: CalendarDays, t: site.horarios.dias, d: `Das ${turnos}.`, mostrar: true },
    { Icone: MapPin, t: site.endereco.cidade, d: site.endereco.logradouro, mostrar: true },
  ].filter((d) => d.mostrar);

  return (
    <section id="sobre" aria-labelledby="titulo-sobre" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-2 lg:order-1" data-revelar>
          <div aria-hidden="true" className="bolinhas absolute -top-6 -left-6 size-40 rounded-full text-mostarda-500/60" />
          <div className="relative aspect-[4/3] -rotate-2 overflow-hidden rounded-4xl border-8 border-papel shadow-alta transition duration-500 hover:rotate-0">
            <Foto foto={fotoSobre} sizes="(min-width: 1024px) 540px, 100vw" className="size-full object-cover" />
          </div>
        </div>

        <div className="order-1 lg:order-2" data-revelar>
          <span className="etiqueta">Sobre o Bolinha</span>
          <h2 id="titulo-sobre" className="titulo-secao mt-4">
            Seu lugar para lanchar em {site.cidade}.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-cafe-700">
            O {site.nome} atende em {site.cidade} – {site.estado}, na {site.endereco.logradouro}. Você pode comer no local
            ou pedir delivery pelo WhatsApp, {site.horarios.dias.toLowerCase()}, no horário do almoço e à noite.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-cafe-700">
            Quer conhecer as opções ou tirar alguma dúvida? Chame no WhatsApp ou acompanhe o Bolinha no Instagram.
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-3">
            {destaques.map(({ Icone, t, d }) => (
              <li key={t} className="rounded-3xl bg-papel p-4 shadow-suave">
                <Icone className="size-6 text-ketchup-600" aria-hidden="true" />
                <p className="mt-2 font-bold">{t}</p>
                <p className="text-sm text-cafe-600">{d}</p>
              </li>
            ))}
          </ul>

          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn-claro mt-8">
            <IconeInstagram />
            Seguir @{site.instagram.usuario}
            <span className="sr-only">(Instagram, abre em nova aba)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
