import Image from 'next/image';
import { cn } from '../ui/cn';

/**
 * Capa da receita. Usa a foto enviada pelo admin quando existe; senão, uma ilustração
 * gerada (prato visto de cima) na paleta do tom da receita — nunca uma foto que não seja do prato.
 */
const TONES: Record<string, { bg: string; plate: string; a: string; b: string; c: string; d: string }> = {
  verde: { bg: '#24593e', plate: '#fffdf8', a: '#a9cf3c', b: '#3f8660', c: '#e0a42e', d: '#d8ee9b' },
  limao: { bg: '#c4e267', plate: '#fffdf8', a: '#24593e', b: '#e0a42e', c: '#a9cf3c', d: '#f0f8d8' },
  terra: { bg: '#b9773f', plate: '#fbf7ef', a: '#6b4a38', b: '#e0a42e', c: '#3f8660', d: '#f2ead9' },
  tomate: { bg: '#d9603b', plate: '#fffdf8', a: '#b8452a', b: '#3f8660', c: '#e0a42e', d: '#fbe6dd' },
  cacau: { bg: '#4a3226', plate: '#f2ead9', a: '#6b4a38', b: '#d9603b', c: '#e0a42e', d: '#fbe6dd' },
  creme: { bg: '#f2ead9', plate: '#fffdf8', a: '#e0a42e', b: '#a9cf3c', c: '#d9603b', d: '#fbf0d6' },
  frutas: { bg: '#a8355a', plate: '#fffdf8', a: '#d9603b', b: '#e0a42e', c: '#7a2a8a', d: '#fbe6dd' },
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function RecipeCover({
  slug,
  title,
  tone,
  imageUrl,
  imageAlt,
  className,
  priority,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
}: {
  slug: string;
  title: string;
  tone: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  if (imageUrl) {
    return (
      <div className={cn('relative overflow-hidden bg-sand', className)}>
        <Image src={imageUrl} alt={imageAlt || title} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  const t = TONES[tone] ?? TONES.verde;
  const h = hash(slug);
  const rot = h % 360;
  const blobs = Array.from({ length: 5 }, (_, i) => {
    const angle = ((h >>> (i * 3)) % 360) * (Math.PI / 180) + i * 1.3;
    const dist = 14 + ((h >>> (i * 2)) % 14);
    return { x: 100 + Math.cos(angle) * dist, y: 100 + Math.sin(angle) * dist, r: 13 + ((h >>> (i + 4)) % 12), fill: [t.a, t.b, t.c, t.d, t.a][i] };
  });
  const dots = Array.from({ length: 9 }, (_, i) => {
    const angle = (((h >>> i) % 360) + i * 40) * (Math.PI / 180);
    const dist = 8 + ((h >>> (i + 2)) % 34);
    return { x: 100 + Math.cos(angle) * dist, y: 100 + Math.sin(angle) * dist };
  });
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: t.bg }} role="img" aria-label={`Ilustração do prato: ${title}`}>
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <radialGradient id={`sh-${slug}`} cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* textura de toalha */}
        <g opacity="0.08" stroke={t.plate} strokeWidth="0.6">
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={-20 + i * 18} y1="0" x2={-60 + i * 18} y2="200" />
          ))}
        </g>
        <circle cx="104" cy="106" r="78" fill={`url(#sh-${slug})`} />
        <circle cx="100" cy="100" r="70" fill={t.plate} />
        <circle cx="100" cy="100" r="56" fill="none" stroke={t.bg} strokeOpacity="0.12" strokeWidth="1" />
        <g transform={`rotate(${rot} 100 100)`}>
          {blobs.map((b, i) => (
            <ellipse key={i} cx={b.x} cy={b.y} rx={b.r} ry={b.r * 0.82} fill={b.fill} opacity="0.95" />
          ))}
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r="1.8" fill={i % 2 ? t.b : t.a} opacity="0.9" />
          ))}
          <path d="M78 70 q6 -6 12 0 t12 0" stroke={t.b} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
        {/* garfo */}
        <g transform="translate(176 40) rotate(8)" fill={t.plate} opacity="0.85">
          <rect x="-2" y="18" width="4" height="110" rx="2" />
          <rect x="-8" y="0" width="2.4" height="22" rx="1.2" />
          <rect x="-3" y="0" width="2.4" height="22" rx="1.2" />
          <rect x="2" y="0" width="2.4" height="22" rx="1.2" />
          <rect x="6.5" y="0" width="2.4" height="22" rx="1.2" />
          <rect x="-8" y="18" width="17" height="6" rx="3" />
        </g>
      </svg>
    </div>
  );
}
