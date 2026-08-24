import { useId, useState } from 'react';

export interface DonutSlice { status: string; value: number; tone: string; }

export function DonutChart({ data, size = 168 }: { data: DonutSlice[]; size?: number }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const radius = size / 2;
  const stroke = size * 0.16;
  const r = radius - stroke / 2;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const arcs = data.map((d, i) => {
    const fraction = d.value / total;
    const length = fraction * circumference;
    const arc = { ...d, i, dash: `${length} ${circumference - length}`, dashOffset: -offset };
    offset += length;
    return arc;
  });

  const activeSlice = hover !== null ? data[hover] : null;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label="Distribuição de pedidos por status">
          <circle cx={radius} cy={radius} r={r} fill="none" stroke="#1a1a25" strokeWidth={stroke} />
          {arcs.map((a) => (
            <circle
              key={a.status}
              cx={radius} cy={radius} r={r} fill="none"
              stroke={a.tone} strokeWidth={hover === a.i ? stroke + 4 : stroke}
              strokeDasharray={a.dash} strokeDashoffset={a.dashOffset}
              strokeLinecap="butt"
              style={{ transition: 'stroke-width .2s, opacity .2s', opacity: hover === null || hover === a.i ? 1 : 0.45 }}
              className="cursor-pointer"
              onMouseEnter={() => setHover(a.i)}
              onMouseLeave={() => setHover(null)}
              pathLength={circumference}
            >
              <animate attributeName="stroke-dasharray" from={`0 ${circumference}`} to={a.dash} dur="0.9s" fill="freeze" begin={`${a.i * 0.08}s`} calcMode="spline" keySplines="0.16 1 0.3 1" />
            </circle>
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-xl font-extrabold tnum">{(activeSlice ?? { value: total }).value.toLocaleString('pt-BR')}</p>
            <p className="text-[10px] text-dim">{activeSlice ? activeSlice.status : 'Total'}</p>
          </div>
        </div>
      </div>

      <ul className="grid flex-1 grid-cols-1 gap-1.5 text-[12px]" id={`${id}-legend`}>
        {data.map((d, i) => (
          <li
            key={d.status}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className="flex cursor-default items-center gap-2 rounded-md px-1.5 py-1 transition"
            style={{ background: hover === i ? 'rgba(255,255,255,.04)' : undefined }}
          >
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.tone }} />
            <span className="flex-1 text-mute">{d.status}</span>
            <span className="font-semibold tnum">{d.value.toLocaleString('pt-BR')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
