import React from 'react';
import type { ResilienceTrendPoint } from '../services/api';
import EmptyState from './EmptyState';
import * as Icons from './Icons';

interface ResilienceTrendChartProps {
  trend: ResilienceTrendPoint[];
  height?: number;
}

/** Lightweight inline-SVG line chart — no external chart library. */
export const ResilienceTrendChart: React.FC<ResilienceTrendChartProps> = ({ trend, height = 160 }) => {
  if (!trend || trend.length < 2) {
    return (
      <EmptyState
        icon={<Icons.TrendingUp size={28} />}
        title="Not enough data yet"
        message="Check in a few more times and your resilience trend will appear here."
      />
    );
  }

  const W = 600;
  const H = height;
  const pad = { top: 16, right: 12, bottom: 22, left: 12 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const xs = trend.map((_, i) => pad.left + (innerW * i) / (trend.length - 1));
  const ys = trend.map((p) => pad.top + innerH * (1 - Math.max(0, Math.min(100, p.score)) / 100));

  const linePath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${xs[xs.length - 1].toFixed(1)} ${(H - pad.bottom).toFixed(1)} L ${xs[0].toFixed(1)} ${(H - pad.bottom).toFixed(1)} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img" aria-label="Resilience trend">
      <defs>
        <linearGradient id="resArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(190 80% 42%)" stopOpacity="0.30" />
          <stop offset="100%" stopColor="hsl(190 80% 42%)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* gridlines at 25/50/75 */}
      {[25, 50, 75].map((g) => {
        const y = pad.top + innerH * (1 - g / 100);
        return <line key={g} x1={pad.left} y1={y} x2={W - pad.right} y2={y} stroke="hsl(var(--border-color))" strokeWidth={1} strokeDasharray="4 6" />;
      })}

      <path d={areaPath} fill="url(#resArea)" />
      <path d={linePath} fill="none" stroke="hsl(var(--primary))" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r={i === xs.length - 1 ? 4.5 : 3} fill="hsl(var(--primary))" stroke="hsl(var(--bg-secondary))" strokeWidth={1.5} />
      ))}
    </svg>
  );
};

export default ResilienceTrendChart;
