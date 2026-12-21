import { Eye, MousePointerClick, IndianRupee, Layers } from 'lucide-react';
import { formatCompactNumber, formatInr } from '../data/seasonalData';

interface MetricCardsProps {
  impressions: number;
  clicks: number;
  revenueInr: number;
  queuedCount: number;
  needsImageCount: number;
  targetPinsPerDay: number;
  sparkImpressions: number[];
  sparkClicks: number[];
  sparkRevenue: number[];
  sparkQueue: number[];
  isHalted: boolean;
  onCardClick?: (target: 'analytics' | 'prompts') => void;
}

function Sparkline({
  data,
  stroke,
  gradientId,
}: {
  data: number[];
  stroke: string;
  gradientId: string;
}) {
  const w = 88;
  const h = 30;
  const hasRealData = data.length >= 2 && data.some((v) => v > 0);

  if (!hasRealData) {
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-20 h-7 shrink-0 opacity-45" aria-hidden="true">
        <line
          x1="0"
          y1={h - 6}
          x2={w}
          y2={h - 6}
          stroke={stroke}
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx={w - 2} cy={h - 6} r="2.2" fill={stroke} />
      </svg>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(max - min, 1);

  const points = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * w;
    const y = h - 4 - ((val - min) / range) * (h - 8);
    return { x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-20 h-7 shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="2.5" fill={stroke} />
    </svg>
  );
}

export function MetricCards({
  impressions,
  clicks,
  revenueInr,
  queuedCount,
  needsImageCount,
  targetPinsPerDay,
  sparkImpressions,
  sparkClicks,
  sparkRevenue,
  sparkQueue,
  isHalted,
  onCardClick,
}: MetricCardsProps) {
  const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(1) : '0.0';

  const cards = [
    {
      label: 'Impressions',
      value: impressions > 0 ? formatCompactNumber(impressions) : '0',
      meta: impressions > 0 ? 'Live' : 'No data yet',
      iconBg: 'bg-[#00F0FF]/12 border-[#00F0FF]/30 text-[#00F0FF]',
      cardGlow: 'glow-card-cyan',
      stroke: '#00F0FF',
      gradientId: 'sp-imp',
      data: sparkImpressions,
      icon: Eye,
      metaColor: 'text-[#00F0FF]',
      target: 'analytics' as const,
    },
    {
      label: 'Clicks',
      value: clicks > 0 ? clicks.toLocaleString('en-IN') : '0',
      meta: `CTR ${ctr}%`,
      iconBg: 'bg-[#38BDF8]/12 border-[#38BDF8]/30 text-[#38BDF8]',
      cardGlow: 'glow-card-ice',
      stroke: '#38BDF8',
      gradientId: 'sp-clk',
      data: sparkClicks,
      icon: MousePointerClick,
      metaColor: 'text-[#38BDF8]',
      target: 'analytics' as const,
    },
    {
      label: 'Revenue',
      value: formatInr(revenueInr),
      meta: 'INR',
      iconBg: 'bg-[#F59E0B]/12 border-[#F59E0B]/30 text-[#F59E0B]',
      cardGlow: 'glow-card-amber',
      stroke: '#F59E0B',
      gradientId: 'sp-rev',
      data: sparkRevenue,
      icon: IndianRupee,
      metaColor: 'text-[#F59E0B]',
      target: 'analytics' as const,
    },
    {
      label: 'Queue',
      value: `${queuedCount}`,
      meta: `${needsImageCount} Need Img · ${targetPinsPerDay}/d`,
      iconBg: isHalted
        ? 'bg-rose-500/15 border-rose-500/35 text-rose-400'
        : 'bg-[#00F0FF]/12 border-[#00F0FF]/30 text-[#00F0FF]',
      cardGlow: isHalted ? 'hover:border-rose-500/50' : 'glow-card-cyan',
      stroke: isHalted ? '#FB7185' : '#38BDF8',
      gradientId: 'sp-q',
      data: sparkQueue,
      icon: Layers,
      metaColor: isHalted ? 'text-rose-400' : 'text-slate-400',
      target: 'prompts' as const,
    },
  ];

  return (
    <section
      aria-label="Summary Metrics"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onCardClick?.(card.target)}
            className={`group surface-card rounded-2xl p-3.5 sm:p-5 text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${card.cardGlow}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-medium text-slate-400 tracking-wide truncate">
                {card.label}
              </span>
              <span className={`icon-chip w-8 h-8 sm:w-9 sm:h-9 border shrink-0 ${card.iconBg}`}>
                <Icon className="w-4 h-4" strokeWidth={1.9} />
              </span>
            </div>

            <div className="mt-3 flex items-end justify-between gap-2">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white tabular-nums truncate">
                {card.value}
              </span>
              <span className="hidden sm:block">
                <Sparkline data={card.data} stroke={card.stroke} gradientId={card.gradientId} />
              </span>
            </div>

            <p className={`mt-2 text-[11px] font-mono tabular-nums truncate ${card.metaColor}`}>
              {card.meta}
            </p>
          </button>
        );
      })}
    </section>
  );
}
