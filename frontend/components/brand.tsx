import { Link } from '@inertiajs/react';
import { Wallet } from 'lucide-react';

type BrandProps = { compact?: boolean };

export function Brand({ compact = false }: BrandProps) {
  return (
    <Link href="/dashboard" aria-label="Fintrack Finance Aps beranda" className={`inline-flex items-center gap-2.5 text-white ${compact ? 'text-[13px] sm:text-sm' : 'text-lg'}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-graphite text-copper">
        <Wallet size={15} strokeWidth={1.6} />
      </span>
      <span className="font-semibold tracking-[-.055em]">Fintrack Finance Aps<span className="text-copper">.</span></span>
    </Link>
  );
}
