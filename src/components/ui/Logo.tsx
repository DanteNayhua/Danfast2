import logoUrl from '../../assets/logo.jpg';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={logoUrl}
        alt="Danfast"
        width={size}
        height={size}
        className="rounded-full object-cover ring-2 ring-[#F97316]/70 shadow-sm"
      />
      <div className="leading-none">
        <span className="font-display text-lg font-extrabold tracking-tight text-white">
          Dan<span className="text-[#F97316]">fast</span>
        </span>
        <p className="text-[11px] font-medium text-zinc-400">Comida Rápida</p>
      </div>
    </div>
  );
}
