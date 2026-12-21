import { useState } from 'react';
import { Clock, Shuffle, CheckCircle2, PauseCircle, Send, Calendar, Plus, Trash2 } from 'lucide-react';
import type { ScheduleSlot, SlotStatus } from '../types/dashboard';

interface ScheduleCalendarTabProps {
  scheduleDays: string[];
  schedule: ScheduleSlot[];
  isHalted: boolean;
  onGenerateDaySlots: (dayIndex: number) => void;
  onAddSingleSlot: (dayIndex: number) => void;
  onShuffleDayTimes: (dayIndex: number) => void;
  onCycleSlotStatus: (slotId: string) => void;
  onPublishSlotNow: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
}

export function ScheduleCalendarTab({
  scheduleDays,
  schedule,
  isHalted,
  onGenerateDaySlots,
  onAddSingleSlot,
  onShuffleDayTimes,
  onCycleSlotStatus,
  onPublishSlotNow,
  onDeleteSlot,
}: ScheduleCalendarTabProps) {
  const [selectedDay, setSelectedDay] = useState(0);

  const daySlots = schedule
    .filter((s) => s.dayIndex === selectedDay)
    .sort((a, b) => a.timeIst.localeCompare(b.timeIst));

  const statusMeta = (status: SlotStatus) => {
    if (isHalted && status !== 'Posted') {
      return { label: 'Halted', color: 'text-rose-400', dot: '#FB7185', border: 'border-rose-500/30' };
    }
    switch (status) {
      case 'Posted':
        return { label: 'Posted', color: 'text-emerald-400', dot: '#34D399', border: 'border-emerald-500/25' };
      case 'Queued':
        return { label: 'Queued', color: 'text-[#00F0FF]', dot: '#00F0FF', border: 'border-[#00F0FF]/30' };
      default:
        return { label: 'Scheduled', color: 'text-[#38BDF8]', dot: '#38BDF8', border: 'border-slate-700/80' };
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#0E1422] border border-slate-800/90 overflow-x-auto no-scrollbar max-w-full">
          {scheduleDays.map((dayLabel, idx) => (
            <button
              key={dayLabel}
              type="button"
              onClick={() => setSelectedDay(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedDay === idx
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {dayLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onAddSingleSlot(selectedDay)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#00F0FF]" />
            Add Slot
          </button>

          {daySlots.length > 0 && (
            <button
              type="button"
              onClick={() => onShuffleDayTimes(selectedDay)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-xs font-semibold text-[#F59E0B] transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle IST
            </button>
          )}
        </div>
      </div>

      {isHalted && (
        <div className="rounded-xl bg-rose-500/12 border border-rose-500/40 px-4 py-2.5 flex items-center gap-2.5 text-xs text-rose-200 font-medium">
          <PauseCircle className="w-4 h-4 text-rose-400 shrink-0" />
          Kill Switch Active — Dispatch Paused
        </div>
      )}

      {/* Empty Visual State */}
      {daySlots.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center shadow-[0_0_32px_rgba(245,158,11,0.16)]">
            <Clock className="w-7 h-7 text-[#F59E0B]" strokeWidth={1.8} />
          </div>
          <h3 className="font-display text-lg font-semibold text-white">No Slots Scheduled</h3>
          <button
            type="button"
            onClick={() => onGenerateDaySlots(selectedDay)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00F0FF] hover:bg-[#38BDF8] text-[#070A12] text-sm font-semibold transition-all"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            Create 8 Random IST Slots
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {daySlots.map((slot, index) => {
              const meta = statusMeta(slot.status);
              return (
                <article
                  key={slot.id}
                  className={`group surface-card rounded-2xl p-4 flex flex-col justify-between gap-3 ${meta.border} hover:border-[#00F0FF]/50`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-white tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#00F0FF]" />
                      {slot.timeIst}
                    </span>
                    <span className={`text-xs font-medium ${meta.color}`}>{meta.label}</span>
                  </div>

                  <div>
                    <p className="font-mono text-[11px] text-slate-500">Slot #{index + 1} · IST</p>
                    <h4 className="mt-0.5 font-display text-sm font-semibold text-slate-100 truncate">
                      {slot.productName}
                    </h4>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {slot.status !== 'Posted' && (
                        <button
                          type="button"
                          disabled={isHalted}
                          onClick={() => onPublishSlotNow(slot.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#00F0FF]/12 hover:bg-[#00F0FF]/25 disabled:opacity-40 border border-[#00F0FF]/35 text-[11px] font-medium text-[#00F0FF]"
                        >
                          <Send className="w-3 h-3" />
                          Post
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onCycleSlotStatus(slot.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-200"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Status
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSlot(slot.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/12"
                      aria-label="Delete slot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Minimal IST Spread Bar */}
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="relative h-9 rounded-xl bg-[#070A12] border border-slate-800 px-3">
              <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-px bg-slate-800" />
              {daySlots.map((slot) => {
                const [hh, mm] = slot.timeIst.split(':').map(Number);
                const mins = hh * 60 + mm;
                const pct = Math.max(3, Math.min(97, ((mins - 480) / (1320 - 480)) * 100));
                const meta = statusMeta(slot.status);
                return (
                  <div
                    key={slot.id}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-[#070A12] transition-transform hover:scale-125"
                    style={{
                      left: `${pct}%`,
                      backgroundColor: meta.dot,
                      boxShadow: `0 0 10px ${meta.dot}99`,
                    }}
                    title={`${slot.timeIst} IST · ${meta.label}`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 tabular-nums">
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00</span>
              <span>20:00</span>
              <span>22:00</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
