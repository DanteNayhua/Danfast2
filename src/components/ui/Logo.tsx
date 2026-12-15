import logoUrl from '../../assets/logo.svg';

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={logoUrl}
        alt="Danfast"
        width={size}
        height={size}
        className="rounded-xl shadow-xs"
      />
      <div className="leading-none">
        <span className="font-display text-lg font-extrabold tracking-tight text-[#18181B]">
          Dan<span className="text-[#E11D48]">fast</span>
        </span>
        <p className="text-[11px] font-medium text-[#52525B]">Rápido &amp; Fresco</p>
      </div>
    </div>
  );
}
