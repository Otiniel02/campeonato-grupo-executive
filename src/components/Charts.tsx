import React, { useState } from 'react';
import { MatchOutcome } from '../types';

/* ==================== PROGRESSION AREA/LINE CHART ==================== */
interface ProgressionPoint {
  label: string;
  cumulativePoints: number;
  points: number;
  outcome: MatchOutcome;
  subtitle?: string;
}

export const ProgressionLineChart: React.FC<{ data: ProgressionPoint[] }> = ({ data }) => {
  const [hovered, setHovered] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-[#f7f8fa] text-xs font-semibold text-neutral-500">
        Ainda não existem resultados registados para apresentar evolução.
      </div>
    );
  }

  const width = 560;
  const height = 200;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const maxVal = Math.max(6, ...data.map((d) => d.cumulativePoints));

  const coords = data.map((d, i) => {
    const x = data.length === 1 ? padX + innerW / 2 : padX + (i / (data.length - 1)) * innerW;
    const y = padY + innerH - (d.cumulativePoints / maxVal) * innerH;
    return { x, y, ...d };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`
      : '';

  const gridLines = [0, 0.5, 1];
  const activePoint = hovered !== null ? coords[hovered] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full overflow-visible"
        role="img"
        aria-label="Gráfico de evolução de pontos"
      >
        <defs>
          <linearGradient id="execAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111317" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#111317" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridLines.map((ratio) => {
          const y = padY + innerH - ratio * innerH;
          const val = Math.round(ratio * maxVal);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e5e7eb"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-neutral-400 text-[10px] font-semibold"
              >
                {val}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#execAreaGrad)" />}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#111317"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c, idx) => {
          const isActive = hovered === idx;
          const dotFill =
            c.outcome === 'vitoria'
              ? '#111317'
              : c.outcome === 'empate'
                ? '#6b7280'
                : '#9ca3af';
          return (
            <g
              key={`${c.label}-${idx}`}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isActive ? 6 : 4.2}
                fill={dotFill}
                stroke="#ffffff"
                strokeWidth="2"
                className="transition-all"
              />
              <text
                x={c.x}
                y={height - 4}
                textAnchor="middle"
                className="fill-neutral-500 text-[10px] font-semibold"
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <div className="pointer-events-none absolute right-2 top-2 rounded-lg border border-neutral-200 bg-[#111317] px-3 py-1.5 text-xs text-white shadow-md">
          <div className="font-bold">{activePoint.cumulativePoints} pts acumulados</div>
          <div className="text-[11px] text-neutral-300">
            {activePoint.label} · +{activePoint.points} pts (
            {activePoint.outcome === 'vitoria'
              ? 'Vitória'
              : activePoint.outcome === 'empate'
                ? 'Empate'
                : 'Derrota'}
            )
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== OUTCOME DONUT CHART ==================== */
export const OutcomeDonutChart: React.FC<{
  wins: number;
  draws: number;
  losses: number;
}> = ({ wins, draws, losses }) => {
  const total = wins + draws + losses;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const winFrac = total > 0 ? wins / total : 0;
  const drawFrac = total > 0 ? draws / total : 0;
  const lossFrac = total > 0 ? losses / total : 0;

  const winLen = winFrac * circumference;
  const drawLen = drawFrac * circumference;
  const lossLen = lossFrac * circumference;

  const winPct = total > 0 ? Math.round(winFrac * 100) : 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
          <circle cx="56" cy="56" r={radius} fill="none" stroke="#eceef2" strokeWidth="12" />
          {total > 0 && (
            <>
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="#111317"
                strokeWidth="12"
                strokeDasharray={`${winLen} ${circumference}`}
                strokeDashoffset="0"
              />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="#6b7280"
                strokeWidth="12"
                strokeDasharray={`${drawLen} ${circumference}`}
                strokeDashoffset={-winLen}
              />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="#cbd2dc"
                strokeWidth="12"
                strokeDasharray={`${lossLen} ${circumference}`}
                strokeDashoffset={-(winLen + drawLen)}
              />
            </>
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-extrabold text-[#111317]">{winPct}%</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
            Vitórias
          </span>
        </div>
      </div>

      <div className="space-y-2.5 text-xs sm:text-sm min-w-[140px]">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 font-semibold text-neutral-700">
            <span className="h-2.5 w-2.5 rounded-full bg-[#111317]" />
            Vitórias
          </span>
          <strong className="font-extrabold text-[#111317]">{wins}</strong>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 font-semibold text-neutral-700">
            <span className="h-2.5 w-2.5 rounded-full bg-[#6b7280]" />
            Empates
          </span>
          <strong className="font-extrabold text-[#111317]">{draws}</strong>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 font-semibold text-neutral-700">
            <span className="h-2.5 w-2.5 rounded-full bg-[#cbd2dc]" />
            Derrotas
          </span>
          <strong className="font-extrabold text-[#111317]">{losses}</strong>
        </div>
      </div>
    </div>
  );
};

/* ==================== HORIZONTAL BAR CHART ==================== */
export const HorizontalBarChart: React.FC<{
  items: { label: string; value: number; max?: number; hint?: string }[];
}> = ({ items }) => {
  const maxVal = Math.max(1, ...items.map((i) => i.max ?? i.value));
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.min(100, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#111317] truncate">{item.label}</span>
              <span className="shrink-0 font-semibold text-neutral-500">
                <strong className="text-[#111317]">{item.value}</strong>
                {item.hint ? ` · ${item.hint}` : ''}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#eceef2]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#111317] to-[#4b5260] transition-all duration-500"
                style={{ width: `${Math.max(item.value > 0 ? 6 : 0, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ==================== RECENT FORM BADGES ==================== */
export const FormBadges: React.FC<{ form: MatchOutcome[] }> = ({ form }) => {
  if (!form || form.length === 0) {
    return <span className="text-xs text-neutral-400">—</span>;
  }
  return (
    <div className="inline-flex items-center gap-1">
      {form.map((o, idx) => {
        const letter = o === 'vitoria' ? 'V' : o === 'empate' ? 'E' : 'D';
        const style =
          o === 'vitoria'
            ? 'bg-[#111317] text-white'
            : o === 'empate'
              ? 'bg-neutral-400 text-white'
              : 'bg-[#e5e8ee] text-neutral-600';
        const title = o === 'vitoria' ? 'Vitória' : o === 'empate' ? 'Empate' : 'Derrota';
        return (
          <span
            key={idx}
            title={title}
            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-extrabold ${style}`}
          >
            {letter}
          </span>
        );
      })}
    </div>
  );
};
