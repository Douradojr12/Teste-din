import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { requireAdmin } from '@/lib/auth';
import { AdminNav } from './AdminNav';

export const metadata: Metadata = { title: { default: 'Admin', template: '%s · Admin Garfo Leve' }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const v = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="border-b border-line bg-paper lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 px-5 py-4">
          <Logo href="/admin" />
          <span className="rounded-full bg-forest-900 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-lime-400">Admin</span>
        </div>
        <AdminNav />
        <div className="hidden px-5 py-4 text-xs text-muted lg:block">
          <p className="truncate">{v.email}</p>
          <Link href="/painel" className="mt-1 inline-block font-semibold text-forest-700 hover:underline">Voltar ao site</Link>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
