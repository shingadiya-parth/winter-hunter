import { useState } from 'react';
import { Copy, Check, ArrowRight, Search, RotateCcw, Plus, Trash2, Sparkles } from 'lucide-react';
import type { PromptCard, PromptStatus } from '../types/dashboard';
import { PinArtwork } from './PinArtwork';

interface PromptVaultTabProps {
  prompts: PromptCard[];
  onCopyPrompt: (prompt: PromptCard) => void;
  onMarkQueued: (id: string) => void;
  onResetStatus: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  onAddPrompt: (productName: string, aiAngle: string, category: string, targetVisual: string) => void;
}

export function PromptVaultTab({
  prompts,
  onCopyPrompt,
  onMarkQueued,
  onResetStatus,
  onDeletePrompt,
  onAddPrompt,
}: PromptVaultTabProps) {
  const [filter, setFilter] = useState<'Needs Image' | 'All' | 'Queued'>('All');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);

  const [newName, setNewName] = useState('');
  const [newAngle, setNewAngle] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newVisual, setNewVisual] = useState('');

  const filtered = prompts.filter((item) => {
    const matchesStatus = filter === 'All' ? true : item.status === filter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.productName.toLowerCase().includes(q) ||
      item.aiAngle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const needsImageCount = prompts.filter((p) => p.status === 'Needs Image').length;
  const queuedCount = prompts.filter((p) => p.status === 'Queued').length;

  const handleCopy = (card: PromptCard) => {
    onCopyPrompt(card);
    setCopiedId(card.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === card.id ? null : current));
    }, 1800);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newAngle.trim()) return;
    onAddPrompt(
      newName.trim(),
      newAngle.trim(),
      newCategory.trim() || 'General',
      newVisual.trim()
    );
    setNewName('');
    setNewAngle('');
    setNewCategory('');
    setNewVisual('');
    setShowComposer(false);
    setFilter('Needs Image');
  };

  return (
    <div className="space-y-4">
      {/* Compact Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#0E1422] border border-slate-800/90 overflow-x-auto no-scrollbar max-w-full">
          {(
            [
              { id: 'All', label: `All (${prompts.length})` },
              { id: 'Needs Image', label: `Need Img (${needsImageCount})` },
              { id: 'Queued', label: `Queued (${queuedCount})` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                filter === opt.id
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {prompts.length > 0 && (
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full sm:w-48 pl-9 pr-3 py-2 rounded-xl bg-[#0E1422] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]/60"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowComposer((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#00F0FF] text-[#070A12] text-sm font-semibold hover:bg-[#38BDF8] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            New Prompt
          </button>
        </div>
      </div>

      {/* Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreate}
          className="surface-card rounded-2xl border-[#00F0FF]/35 p-4 sm:p-5 space-y-3.5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Product Name *"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
            />
            <input
              type="text"
              required
              value={newAngle}
              onChange={(e) => setNewAngle(e.target.value)}
              placeholder="AI Hook / Angle *"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
            />
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <textarea
            rows={2}
            value={newVisual}
            onChange={(e) => setNewVisual(e.target.value)}
            placeholder="2:3 Visual prompt..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#00F0FF] text-[#070A12] text-sm font-semibold hover:bg-[#38BDF8] transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Empty Visual State */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex items-center justify-center shadow-[0_0_32px_rgba(0,240,255,0.18)]">
            <Sparkles className="w-7 h-7 text-[#00F0FF]" strokeWidth={1.8} />
          </div>
          <h3 className="font-display text-lg font-semibold text-white">No Prompts Yet</h3>
          <button
            type="button"
            onClick={() => {
              if (prompts.length > 0) {
                setFilter('All');
                setSearch('');
              } else {
                setShowComposer(true);
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00F0FF]/12 hover:bg-[#00F0FF]/20 border border-[#00F0FF]/40 text-[#00F0FF] text-sm font-semibold transition-all"
          >
            <Plus className="w-4 h-4" />
            {prompts.length > 0 ? 'Show All' : 'Add Prompt'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((card) => {
            const isCopied = copiedId === card.id;
            const statusColor: Record<PromptStatus, string> = {
              'Needs Image': 'text-[#F59E0B]',
              Queued: 'text-[#00F0FF]',
              Posted: 'text-emerald-400',
            };

            return (
              <article
                key={card.id}
                className="group surface-card glow-card-cyan rounded-2xl overflow-hidden flex flex-col sm:flex-row items-stretch"
              >
                <div className="relative w-full sm:w-40 shrink-0 border-b sm:border-b-0 sm:border-r border-slate-800/80">
                  <PinArtwork
                    src={card.imageUrl}
                    alt={card.productName}
                    title={card.productName}
                    tone={card.fallbackTone}
                    aspectClass="aspect-[3/2] sm:aspect-auto sm:h-full"
                    className="sm:min-h-[190px]"
                  />
                  <span className="absolute bottom-2 left-2 font-mono text-[10px] px-2 py-0.5 rounded bg-[#070A12]/80 text-slate-200 border border-slate-700/70">
                    2:3
                  </span>
                </div>

                <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400 truncate">{card.category}</span>
                      <span className={`font-medium whitespace-nowrap ${statusColor[card.status]}`}>
                        {card.status}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-white leading-snug">
                      {card.productName}
                    </h3>
                    <p className="text-xs text-[#38BDF8] font-medium">{card.aiAngle}</p>
                    {card.targetVisual && (
                      <p className="font-mono text-[11px] text-slate-400 line-clamp-2">
                        {card.fullPrompt}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(card)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                        isCopied
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-[#00F0FF] text-[#070A12] hover:bg-[#38BDF8]'
                      }`}
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>

                    {card.status === 'Needs Image' ? (
                      <button
                        type="button"
                        onClick={() => onMarkQueued(card.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        Queue
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onResetStatus(card.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeletePrompt(card.id)}
                      className="ml-auto p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/12 transition-colors"
                      aria-label={`Delete ${card.productName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
