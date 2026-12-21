import { useState } from 'react';
import { IndianRupee, Plus, Trash2, BarChart3 } from 'lucide-react';
import type { ChartDataPoint, WeeklyRevenueLog } from '../types/dashboard';
import { formatCompactNumber, formatInr } from '../data/seasonalData';

interface AnalyticsEarningsTabProps {
  chartSeries: ChartDataPoint[];
  revenueLogs: WeeklyRevenueLog[];
  onLogRevenue: (entry: Omit<WeeklyRevenueLog, 'id'>) => void;
  onDeleteLog: (id: string) => void;
}

type MetricSeries = 'impressions' | 'clicks' | 'saves';

export function AnalyticsEarningsTab({
  chartSeries,
  revenueLogs,
  onLogRevenue,
  onDeleteLog,
}: AnalyticsEarningsTabProps) {
  const [activeMetric, setActiveMetric] = useState<MetricSeries>('impressions');
  const [weekLabel, setWeekLabel] = useState('');
  const [revenueInr, setRevenueInr] = useState('');
  const [clicks, setClicks] = useState('');
  const [orders, setOrders] = useState('');

  const metricMeta: Record<MetricSeries, { label: string; color: string; gradient: string }> = {
    impressions: { label: 'Impressions', color: '#00F0FF', gradient: 'cg-cyan' },
    clicks: { label: 'Clicks', color: '#38BDF8', gradient: 'cg-ice' },
    saves: { label: 'Saves', color: '#F59E0B', gradient: 'cg-amber' },
  };

  const hasChartData = chartSeries.length > 0;
  const totalLoggedInr = revenueLogs.reduce((sum, log) => sum + log.revenueInr, 0);

  const svgW = 720;
  const svgH = 220;
  const padL = 46;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = svgW - padL - padR;
  const innerH = svgH - padT - padB;
  const maxVal = hasChartData ? Math.max(...chartSeries.map((pt) => pt[activeMetric]), 10) : 100;
  const currentMeta = metricMeta[activeMetric];

  const coords = chartSeries.map((pt, i) => ({
    x: padL + (chartSeries.length > 1 ? (i / (chartSeries.length - 1)) * innerW : innerW / 2),
    y: padT + innerH - (pt[activeMetric] / (maxVal * 1.15)) * innerH,
    pt,
  }));

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = hasChartData
    ? `${linePath} L ${coords[coords.length - 1].x} ${padT + innerH} L ${padL} ${padT + innerH} Z`
    : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rev = Number(revenueInr);
    if (!Number.isFinite(rev) || rev <= 0) return;
    onLogRevenue({
      weekLabel: weekLabel.trim() || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      revenueInr: Math.round(rev),
      clicks: Number(clicks) || 0,
      orders: Number(orders) || 0,
      notes: '',
    });
    setWeekLabel('');
    setRevenueInr('');
    setClicks('');
    setOrders('');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-stretch">
        {/* Chart Panel */}
        <section className="xl:col-span-2 surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="icon-chip w-9 h-9 bg-[#00F0FF]/12 border border-[#00F0FF]/30 text-[#00F0FF]">
                <BarChart3 className="w-4 h-4" />
              </span>
              <h3 className="font-display text-base font-semibold text-white">Analytics</h3>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-[#070A12] border border-slate-800">
              {(['impressions', 'clicks', 'saves'] as MetricSeries[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setActiveMetric(m)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    activeMetric === m
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {metricMeta[m].label}
                </button>
              ))}
            </div>
          </div>

          {!hasChartData ? (
            <div className="h-[220px] rounded-xl bg-[#070A12] border border-dashed border-slate-800 flex flex-col items-center justify-center gap-2 text-center p-4">
              <BarChart3 className="w-8 h-8 text-slate-600" strokeWidth={1.6} />
              <p className="text-xs font-medium text-slate-400">No Chart Data Yet</p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full min-w-[460px] h-auto block">
                <defs>
                  <linearGradient id={currentMeta.gradient} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={currentMeta.color} stopOpacity="0.32" />
                    <stop offset="100%" stopColor={currentMeta.color} stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[0, 0.5, 1].map((step) => {
                  const y = padT + innerH - step * innerH;
                  return (
                    <g key={step}>
                      <line
                        x1={padL}
                        x2={svgW - padR}
                        y1={y}
                        y2={y}
                        stroke="rgba(148,163,184,0.12)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fill="#64748B"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {formatCompactNumber(Math.round(maxVal * 1.15 * step))}
                      </text>
                    </g>
                  );
                })}

                <path d={areaPath} fill={`url(#${currentMeta.gradient})`} />
                <path d={linePath} fill="none" stroke={currentMeta.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {coords.map(({ x, y, pt }) => (
                  <g key={pt.label}>
                    <circle cx={x} cy={y} r="4" fill="#070A12" stroke={currentMeta.color} strokeWidth="2.2" />
                    <text
                      x={x}
                      y={svgH - 8}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </section>

        {/* Quick Commission Logger */}
        <section className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="icon-chip w-9 h-9 bg-[#F59E0B]/12 border border-[#F59E0B]/30 text-[#F59E0B]">
                  <IndianRupee className="w-4 h-4" />
                </span>
                <h3 className="font-display text-base font-semibold text-white">Log INR</h3>
              </div>
              <span className="font-mono text-xs text-[#F59E0B] tabular-nums font-semibold">
                {formatInr(totalLoggedInr)}
              </span>
            </div>

            <input
              type="text"
              value={weekLabel}
              onChange={(e) => setWeekLabel(e.target.value)}
              placeholder="Week (e.g. W1 Dec)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
            />

            <input
              type="number"
              required
              min={1}
              value={revenueInr}
              onChange={(e) => setRevenueInr(e.target.value)}
              placeholder="Commission ₹ *"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                min={0}
                value={clicks}
                onChange={(e) => setClicks(e.target.value)}
                placeholder="Clicks"
                className="w-full px-3 py-2 rounded-xl bg-[#070A12] border border-slate-700/90 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
              />
              <input
                type="number"
                min={0}
                value={orders}
                onChange={(e) => setOrders(e.target.value)}
                placeholder="Orders"
                className="w-full px-3 py-2 rounded-xl bg-[#070A12] border border-slate-700/90 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-[#070A12] text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" strokeWidth={2.4} />
              Save Entry
            </button>
          </form>
        </section>
      </div>

      {/* Ledger */}
      {revenueLogs.length > 0 && (
        <section className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#070A12]/60 text-[11px] font-medium text-slate-400">
                  <th className="py-3 px-4">Week</th>
                  <th className="py-3 px-3 text-right">Clicks</th>
                  <th className="py-3 px-3 text-right">Orders</th>
                  <th className="py-3 px-3 text-right">INR</th>
                  <th className="py-3 px-3 text-right w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {revenueLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-white whitespace-nowrap">{log.weekLabel}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">{log.clicks}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">{log.orders}</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-[#F59E0B] tabular-nums whitespace-nowrap">
                      {formatInr(log.revenueInr)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/12"
                        aria-label="Delete log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
