import Link from 'next/link';
import { forwardRef, type ButtonHTMLAttributes, type ComponentProps } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'lime' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 select-none disabled:opacity-50 disabled:pointer-events-none active:scale-[0.97] whitespace-nowrap';
const variants: Record<Variant, string> = {
  primary: 'bg-forest-900 text-cream hover:bg-forest-800 shadow-soft hover:shadow-lift',
  secondary: 'bg-forest-100 text-forest-900 hover:bg-forest-50 hover:ring-1 hover:ring-forest-600/20',
  ghost: 'text-forest-900 hover:bg-forest-100/70',
  lime: 'bg-lime-400 text-forest-950 hover:bg-lime-300 shadow-soft hover:shadow-lift',
  danger: 'bg-tomato-500 text-white hover:brightness-110',
  outline: 'border border-line bg-paper text-forest-900 hover:border-forest-600/40 hover:bg-forest-50',
};
const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-14 px-7 text-base',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }>(
  function Button({ variant = 'primary', size = 'md', className, ...props }, ref) {
    return <button ref={ref} className={buttonClass(variant, size, className)} {...props} />;
  },
);

export function ButtonLink({ variant = 'primary', size = 'md', className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
