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
      className="em-fundo-escuro bg-cafe-900 py-20 text-creme sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="titulo-localizacao" className="titulo-secao text-creme" data-revelar>
          Horários e localização
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr_1.25fr] lg:gap-8">
          <div data-revelar>
            <h3 className="font-display text-2xl font-semibold">Horários</h3>
            <p className="mt-4 text-lg text-creme/80">{site.horarios.dias}</p>
            <ul className="mt-2 space-y-1">
              {site.horarios.turnos.map((t) => (
                <li key={t.abre} className="font-display text-3xl font-semibold sm:text-4xl">
                  {formatarTurno(t)}
                </li>
              ))}
            </ul>
            <StatusAberto />
          </div>

          <div data-revelar>
            <h3 className="font-display text-2xl font-semibold">Endereço</h3>
            <address className="mt-4 text-xl leading-relaxed not-italic">
              {site.endereco.logradouro}
              <br />
              {site.endereco.cidade} – {site.endereco.estado}
              <br />
              CEP {site.endereco.cep}
            </address>
            <a href={linkRota} target="_blank" rel="noopener noreferrer" className="btn-mostarda mt-6 w-full sm:w-auto">
              Ver rota
              <span className="sr-only">no Google Maps (abre em nova aba)</span>
            </a>
          </div>

          <div className="h-80 overflow-hidden rounded-2xl lg:h-auto lg:min-h-80" data-revelar>
            <MapaSobDemanda />
          </div>
        </div>
      </div>
    </section>
  );
}
