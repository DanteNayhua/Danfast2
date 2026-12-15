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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-rose-50 p-3 text-[#E11D48]">{icon}</div>
      <h3 className="font-display text-base font-bold text-[#18181B]">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-[#52525B]">{description}</p>
      {ctaLabel && ctaTo && (
        <Link
          to={ctaTo}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#E11D48] px-5 text-sm font-semibold text-white transition hover:bg-[#BE123C]"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
