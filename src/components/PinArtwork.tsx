import { useState } from 'react';
import { Snowflake, Flame, Droplets, Sparkles } from 'lucide-react';

interface PinArtworkProps {
  src?: string;
  alt: string;
  title: string;
  tone: 'cyan' | 'amber' | 'ice' | 'emerald';
  className?: string;
  aspectClass?: string;
}

const TONE_MAP = {
  cyan: {
    bg: 'from-[#0D2130] via-[#0B1624] to-[#0B0F19]',
    ring: 'rgba(0, 240, 255, 0.22)',
    iconColor: 'text-[#00F0FF]',
    Icon: Snowflake,
  },
  amber: {
    bg: 'from-[#2A1D0D] via-[#171314] to-[#0B0F19]',
    ring: 'rgba(245, 158, 11, 0.22)',
    iconColor: 'text-[#F59E0B]',
    Icon: Flame,
  },
  ice: {
    bg: 'from-[#0F2438] via-[#0E1729] to-[#0B0F19]',
    ring: 'rgba(56, 189, 248, 0.24)',
    iconColor: 'text-[#38BDF8]',
    Icon: Droplets,
  },
  emerald: {
    bg: 'from-[#0D2622] via-[#0E1724] to-[#0B0F19]',
    ring: 'rgba(52, 211, 153, 0.20)',
    iconColor: 'text-emerald-400',
    Icon: Sparkles,
  },
};

export function PinArtwork({
  src,
  alt,
  title,
  tone,
  className = '',
  aspectClass = 'aspect-[2/3]',
}: PinArtworkProps) {
  const [failed, setFailed] = useState(false);
  const config = TONE_MAP[tone];
  const Icon = config.Icon;

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#0F172A] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F19]/80 via-[#0B0F19]/15 to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${config.bg} ${aspectClass} ${className} flex flex-col items-center justify-center p-4 text-center`}
    >
      <div
        className="w-16 h-16 rounded-2xl border border-white/10 bg-white/[0.03] flex items-center justify-center mb-3"
        style={{ boxShadow: `0 0 36px ${config.ring}` }}
      >
        <Icon className={`w-7 h-7 ${config.iconColor}`} strokeWidth={1.6} />
      </div>
      <p className="text-xs font-medium text-slate-200 line-clamp-2 max-w-[160px] leading-snug">
        {title}
      </p>
      <p className="mt-1 font-mono text-[10px] text-slate-400">2:3 · 1000×1500 px</p>
    </div>
  );
}
