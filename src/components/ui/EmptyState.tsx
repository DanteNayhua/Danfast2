import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function EmptyState({
  icon,
  title,
  description,
  ctaLabel,
  ctaTo,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaTo?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#18181B] px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-orange-500/15 p-3 text-[#F97316]">{icon}</div>
      <h3 className="font-display text-base font-bold text-white">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-zinc-400">{description}</p>
      {ctaLabel && ctaTo && (
        <Link
          to={ctaTo}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F97316] px-5 text-sm font-extrabold text-[#09090B] transition hover:bg-[#EA580C]"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
