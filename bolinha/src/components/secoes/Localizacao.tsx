import { Clock, MapPin, Navigation } from 'lucide-react';
import { MapaSobDemanda } from '@/components/MapaSobDemanda';
import { StatusAberto } from '@/components/StatusAberto';
import { site } from '@/content/site';
import { linkRota } from '@/lib/contato';
import { formatarTurno } from '@/lib/horarios';

export function Localizacao() {
  return (
    <section
      id="localizacao"
      aria-labelledby="titulo-localizacao"
      className="em-fundo-escuro relative overflow-hidden bg-cafe-900 py-20 text-creme sm:py-28"
    >
      <div aria-hidden="true" className="bolinhas absolute inset-0 text-white/[0.04]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl" data-revelar>
          <span className="etiqueta bg-white/10 text-mostarda-300">Horários e localização</span>
          <h2 id="titulo-localizacao" className="titulo-secao mt-4 text-creme">
            Passa aqui ou pede aí.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr_1.25fr]">
          {/* Horários */}
          <div className="rounded-4xl bg-white/[0.06] p-7 ring-1 ring-white/10" data-revelar>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-mostarda-400 text-cafe-900">
                <Clock className="size-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-2xl font-semibold">Horários</h3>
            </div>
            <p className="mt-6 text-sm font-bold tracking-[0.12em] text-mostarda-300 uppercase">{site.horarios.dias}</p>
            <ul className="mt-3 space-y-3">
              {site.horarios.turnos.map((t) => (
                <li key={t.abre} className="font-display text-3xl font-semibold sm:text-4xl">
                  {formatarTurno(t)}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <StatusAberto escuro />
            </div>
          </div>

          {/* Endereço */}
          <div className="flex flex-col rounded-4xl bg-white/[0.06] p-7 ring-1 ring-white/10" data-revelar style={{ '--atraso': '90ms' } as React.CSSProperties}>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-ketchup-600 text-white">
                <MapPin className="size-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-2xl font-semibold">Endereço</h3>
            </div>
            <address className="mt-6 flex-1 text-xl leading-relaxed not-italic">
              <strong className="font-display text-2xl font-semibold">{site.endereco.logradouro}</strong>
              <br />
              {site.endereco.cidade} – {site.endereco.estado}
              <br />
              CEP {site.endereco.cep}
            </address>
            <a href={linkRota} target="_blank" rel="noopener noreferrer" className="btn-mostarda mt-7 w-full">
              <Navigation className="size-5" aria-hidden="true" />
              Ver rota
              <span className="sr-only">no Google Maps (abre em nova aba)</span>
            </a>
          </div>

          {/* Mapa */}
          <div
            className="h-80 overflow-hidden rounded-4xl ring-1 ring-white/10 lg:h-auto lg:min-h-80"
            data-revelar
            style={{ '--atraso': '180ms' } as React.CSSProperties}
          >
            <MapaSobDemanda />
          </div>
        </div>
      </div>
    </section>
  );
}
