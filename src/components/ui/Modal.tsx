'use client';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from './cn';

export function Modal({ open, onClose, title, children, className, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-3xl bg-paper p-0 text-ink shadow-lift backdrop:bg-forest-950/50 backdrop:backdrop-blur-sm open:animate-pop',
        wide ? 'max-w-3xl' : 'max-w-lg',
        className,
      )}
      aria-label={title}
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 className="text-xl text-forest-950">{title}</h2>
        <button onClick={onClose} className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink" aria-label="Fechar">
          <X className="size-5" />
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
    </dialog>
  );
}
