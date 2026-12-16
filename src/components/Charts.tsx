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

export const ProgressionLineChart: React.FC<{
  data: ProgressionPoint[];
  dark?: boolean;
}> = ({ data, dark = false }) => {
  const [hovered, setHovered] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div
        className={`flex h-48 items-center justify-center rounded-xl border border-dashed text-xs font-semibold ${
          dark
            ? 'border-white/15 bg-white/[0.03] text-neutral-400'
            : 'border-neutral-200 bg-[#f7f8fa] text-neutral-500'
        }`}
      >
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
  const gradId = dark ? 'execAreaGradDark' : 'execAreaGradLight';
  const strokeMain = dark ? '#ffffff' : '#111317';

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full overflow-visible"
        role="img"
        aria-label="Gráfico de evolução de pontos"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeMain} stopOpacity={dark ? '0.22' : '0.18'} />
            <stop offset="100%" stopColor={strokeMain} stopOpacity="0.01" />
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
                stroke={dark ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}
                strokeDasharray="3 3"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                className={`${dark ? 'fill-neutral-400' : 'fill-neutral-400'} text-[10px] font-semibold`}
              >
                {val}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={strokeMain}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c, idx) => {
          const isActive = hovered === idx;
          const dotFill = dark
            ? c.outcome === 'vitoria'
              ? '#ffffff'
              : c.outcome === 'empate'
                ? '#9ca3af'
                : '#525866'
            : c.outcome === 'vitoria'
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
                stroke={dark ? '#111318' : '#ffffff'}
                strokeWidth="2"
                className="transition-all"
              />
              <text
                x={c.x}
                y={height - 4}
                textAnchor="middle"
                className={`${dark ? 'fill-neutral-400' : 'fill-neutral-500'} text-[10px] font-semibold`}
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <div
          className={`pointer-events-none absolute right-2 top-2 rounded-lg border px-3 py-1.5 text-xs shadow-md ${
            dark
              ? 'border-white/20 bg-white text-[#08090c]'
              : 'border-neutral-200 bg-[#111317] text-white'
          }`}
        >
          <div className="font-bold">{activePoint.cumulativePoints} pts acumulados</div>
          <div className={`text-[11px] ${dark ? 'text-neutral-600' : 'text-neutral-300'}`}>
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
  dark?: boolean;
}> = ({ wins, draws, losses, dark = false }) => {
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
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={dark ? 'rgba(255,255,255,0.1)' : '#eceef2'}
            strokeWidth="12"
          />
          {total > 0 && (
            <>
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={dark ? '#ffffff' : '#111317'}
                strokeWidth="12"
                strokeDasharray={`${winLen} ${circumference}`}
                strokeDashoffset="0"
              />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={dark ? '#9ca3af' : '#6b7280'}
                strokeWidth="12"
                strokeDasharray={`${drawLen} ${circumference}`}
                strokeDashoffset={-winLen}
              />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={dark ? '#3f4552' : '#cbd2dc'}
                strokeWidth="12"
                strokeDasharray={`${lossLen} ${circumference}`}
                strokeDashoffset={-(winLen + drawLen)}
              />
            </>
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-xl font-extrabold ${dark ? 'text-white' : 'text-[#111317]'}`}>
            {winPct}%
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            Vitórias
          </span>
        </div>
      </div>

      <div className="space-y-2.5 text-xs sm:text-sm min-w-[140px]">
        <div className="flex items-center justify-between gap-4">
          <span
            className={`inline-flex items-center gap-2 font-semibold ${
              dark ? 'text-neutral-200' : 'text-neutral-700'
            }`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${dark ? 'bg-white' : 'bg-[#111317]'}`} />
            Vitórias
          </span>
          <strong className={`font-extrabold ${dark ? 'text-white' : 'text-[#111317]'}`}>
            {wins}
          </strong>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span
            className={`inline-flex items-center gap-2 font-semibold ${
              dark ? 'text-neutral-300' : 'text-neutral-700'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-400" />
            Empates
          </span>
          <strong className={`font-extrabold ${dark ? 'text-white' : 'text-[#111317]'}`}>
            {draws}
          </strong>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span
            className={`inline-flex items-center gap-2 font-semibold ${
              dark ? 'text-neutral-400' : 'text-neutral-700'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${dark ? 'bg-[#3f4552]' : 'bg-[#cbd2dc]'}`}
            />
            Derrotas
          </span>
          <strong className={`font-extrabold ${dark ? 'text-white' : 'text-[#111317]'}`}>
            {losses}
          </strong>
        </div>
      </div>
    </div>
  );
};

/* ==================== HORIZONTAL BAR CHART ==================== */
export const HorizontalBarChart: React.FC<{
  items: { label: string; value: number; max?: number; hint?: string }[];
  dark?: boolean;
}> = ({ items, dark = false }) => {
  const maxVal = Math.max(1, ...items.map((i) => i.max ?? i.value));
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.min(100, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className={`font-bold truncate ${dark ? 'text-white' : 'text-[#111317]'}`}>
                {item.label}
              </span>
              <span
                className={`shrink-0 font-semibold ${
                  dark ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                <strong className={dark ? 'text-white' : 'text-[#111317]'}>{item.value}</strong>
                {item.hint ? ` · ${item.hint}` : ''}
              </span>
            </div>
            <div
              className={`h-2 w-full overflow-hidden rounded-full ${
                dark ? 'bg-white/10' : 'bg-[#eceef2]'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  dark
                    ? 'bg-gradient-to-r from-neutral-300 to-white'
                    : 'bg-gradient-to-r from-[#111317] to-[#4b5260]'
                }`}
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
export const FormBadges: React.FC<{ form: MatchOutcome[]; dark?: boolean }> = ({
  form,
  dark = true,
}) => {
  if (!form || form.length === 0) {
    return <span className="text-xs text-neutral-500">—</span>;
  }
  return (
    <div className="inline-flex items-center gap-1">
      {form.map((o, idx) => {
        const letter = o === 'vitoria' ? 'V' : o === 'empate' ? 'E' : 'D';
        const style = dark
          ? o === 'vitoria'
            ? 'bg-white text-[#08090c]'
            : o === 'empate'
              ? 'bg-neutral-500 text-white'
              : 'bg-white/10 text-neutral-400'
          : o === 'vitoria'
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
