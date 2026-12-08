'use client';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../ui/Button';
import { cn } from '../ui/cn';

export interface Step { position: number; text: string; timer_seconds: number | null }

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.3);
    });
    navigator.vibrate?.([200, 100, 200]);
  } catch {}
}

function Timer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);
  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((endAt.current! - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        setRunning(false);
        beep();
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const pct = ((seconds - left) / seconds) * 100;
  return (
    <div className="mt-8 flex flex-col items-center gap-4">
      <div className="relative grid size-44 place-items-center rounded-full" style={{ background: `conic-gradient(var(--color-lime-400) ${pct}%, rgb(255 255 255 / 0.08) 0)` }}>
        <div className="absolute inset-2 rounded-full bg-forest-950" />
        <span className={cn('relative font-display text-5xl tabular-nums', left === 0 && 'animate-pop text-lime-400')} aria-live="polite">{left === 0 ? 'Pronto!' : fmt(left)}</span>
      </div>
      <div className="flex gap-2">
        {left > 0 && (
          <Button variant="lime" onClick={() => setRunning((r) => !r)}>{running ? <><Pause className="size-4" />Pausar</> : <><Play className="size-4" />{left === seconds ? 'Iniciar timer' : 'Continuar'}</>}</Button>
        )}
        <Button variant="ghost" className="text-cream hover:bg-cream/10" onClick={() => { setRunning(false); setLeft(seconds); }}><RotateCcw className="size-4" />Reiniciar</Button>
      </div>
    </div>
  );
}

export function CookingMode({ title, steps, open, onClose, onFinish }: { title: string; steps: Step[]; open: boolean; onClose: () => void; onFinish: () => void }) {
  const [i, setI] = useState(0);
  const next = useCallback(() => setI((x) => Math.min(steps.length - 1, x + 1)), [steps.length]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    if (!open) return;
    let lock: { release: () => Promise<void> } | null = null;
    (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof lock> } }).wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      lock?.release().catch(() => {});
    };
  }, [open, next, prev, onClose]);

  if (!open) return null;
  const step = steps[i];
  const last = i === steps.length - 1;
  return (
    <div role="dialog" aria-modal aria-label={`Modo cozinha: ${title}`} className="fixed inset-0 z-[90] flex animate-fade-in flex-col bg-forest-950 text-cream">
      <div className="flex items-center justify-between gap-4 px-5 py-4">
        <p className="truncate text-sm text-cream/70">{title}</p>
        <button onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-cream/10" aria-label="Sair do modo cozinha"><X className="size-5" /></button>
      </div>
      <div className="flex gap-1 px-5">
        {steps.map((s, k) => (
          <button key={s.position} onClick={() => setI(k)} className={cn('h-1.5 flex-1 rounded-full transition-colors', k <= i ? 'bg-lime-400' : 'bg-cream/15')} aria-label={`Ir para o passo ${k + 1}`} />
        ))}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-lime-400">Passo {i + 1} de {steps.length}</p>
        <p key={i} className="mt-6 max-w-3xl animate-fade-up font-display text-2xl leading-snug sm:text-4xl">{step.text}</p>
        {step.timer_seconds ? <Timer key={`t${i}`} seconds={step.timer_seconds} /> : null}
      </div>
      <div className="flex items-center justify-between gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <Button variant="ghost" size="lg" className="text-cream hover:bg-cream/10" onClick={prev} disabled={i === 0}><ChevronLeft className="size-5" />Anterior</Button>
        {last ? (
          <Button variant="lime" size="lg" onClick={onFinish}>Terminei!</Button>
        ) : (
          <Button variant="lime" size="lg" onClick={next}>Próximo<ChevronRight className="size-5" /></Button>
        )}
      </div>
    </div>
  );
}
