import { Foto } from '@/components/Foto';
import { IconeInstagram } from '@/components/Icones';
import { fotoSobre } from '@/content/fotos';
import { site } from '@/content/site';
import { formatarTurno } from '@/lib/horarios';

export function Sobre() {
  const turnos = site.horarios.turnos.map(formatarTurno).join(' e das ');
  const atendimento = [site.atendimento.noLocal && 'Consumo no local', site.atendimento.delivery && 'delivery']
    .filter(Boolean)
    .join(' e ');

  return (
    <section id="sobre" aria-labelledby="titulo-sobre" className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-2 aspect-[4/3] overflow-hidden rounded-3xl bg-massa lg:order-1" data-revelar>
          <Foto foto={fotoSobre} sizes="(min-width: 1024px) 540px, 100vw" className="size-full object-cover" />
        </div>

        <div className="order-1 lg:order-2" data-revelar>
          <h2 id="titulo-sobre" className="titulo-secao">
            Sobre o Bolinha
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-cafe-700">
            O {site.nome} atende em {site.cidade} – {site.estado}, na {site.endereco.logradouro}. Você pode comer no local
            ou pedir delivery pelo WhatsApp, {site.horarios.dias.toLowerCase()}, no horário do almoço e à noite.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-cafe-700">
            Quer conhecer as opções ou tirar alguma dúvida? Chame no WhatsApp ou acompanhe o Bolinha no Instagram.
          </p>

          <dl className="mt-8 divide-y divide-linha border-y border-linha">
            {[
              ['Atendimento', atendimento],
              ['Horários', `${site.horarios.dias}, das ${turnos}`],
              ['Endereço', `${site.endereco.logradouro}, ${site.endereco.cidade} – ${site.endereco.estado}`],
            ].map(([t, d]) => (
              <div key={t} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="font-bold">{t}</dt>
                <dd className="text-cafe-700">{d}</dd>
              </div>
            ))}
          </dl>

          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn-claro mt-8">
            <IconeInstagram />
            <span className="sm:hidden">Seguir no Instagram</span>
            <span className="hidden sm:inline">Seguir @{site.instagram.usuario}</span>
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
