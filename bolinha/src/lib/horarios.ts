import { site } from '@/content/site';

const paraMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** "19:00" → "19h", "10:30" → "10h30". */
export const formatarHora = (hhmm: string) => {
  const [h, m] = hhmm.split(':');
  return `${Number(h)}h${m === '00' ? '' : m}`;
};

/** Texto do tipo "10h às 15h" / "19h à 1h" (crase correta para 1h). */
export const formatarTurno = (t: { abre: string; fecha: string }) => {
  const fim = formatarHora(t.fecha);
  const artigo = Number(t.fecha.split(':')[0]) === 1 ? 'à' : 'às'; // "à 1h", "às 15h"
  return `${formatarHora(t.abre)} ${artigo} ${fim}`;
};

/** Minutos desde a meia-noite no horário de Brasília (o do estabelecimento). */
function minutosAgoraEmDouradina(agora: Date) {
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(agora);
  const h = Number(partes.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(partes.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

export type Status = { aberto: boolean; texto: string };

/** Calcula se está aberto agora, considerando turnos que passam da meia-noite. */
export function statusAgora(agora = new Date()): Status {
  const min = minutosAgoraEmDouradina(agora);
  const turnos = site.horarios.turnos.map((t) => ({ ...t, ini: paraMinutos(t.abre), fim: paraMinutos(t.fecha) }));

  for (const t of turnos) {
    const vira = t.fim <= t.ini; // passa da meia-noite
    const dentro = vira ? min >= t.ini || min < t.fim : min >= t.ini && min < t.fim;
    if (dentro) return { aberto: true, texto: `Aberto agora · até ${formatarHora(t.fecha)}` };
  }

  // Próxima abertura
  const proximos = turnos.map((t) => ({ t, falta: (t.ini - min + 1440) % 1440 })).sort((a, b) => a.falta - b.falta);
  const prox = proximos[0];
  return { aberto: false, texto: `Fechado agora · abre às ${formatarHora(prox.t.abre)}` };
}
