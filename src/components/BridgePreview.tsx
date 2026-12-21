import { useEffect } from 'react';
import { ShieldCheck, ExternalLink, X, Lock, ArrowUpRight, Copy, Link2, Plus } from 'lucide-react';
import type { AffiliateProduct } from '../types/dashboard';
import { LogoMark } from './LogoMark';
import { PinArtwork } from './PinArtwork';
import { formatInr } from '../data/seasonalData';

interface BridgePreviewSectionProps {
  product: AffiliateProduct | null;
  onOpenModal: (product: AffiliateProduct) => void;
  onCopyBridge: (slug: string) => void;
  onContinueClick: (product: AffiliateProduct) => void;
  onAddProductClick: () => void;
}

export function BridgePreviewSection({
  product,
  onOpenModal,
  onCopyBridge,
  onContinueClick,
  onAddProductClick,
}: BridgePreviewSectionProps) {
  if (!product) {
    return (
      <section className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="icon-chip w-11 h-11 bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] shrink-0">
            <Link2 className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Bridge Route Preview</h3>
            <p className="font-mono text-xs text-slate-500">/go/product-slug</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAddProductClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#00F0FF]" />
          Add Link
        </button>
      </section>
    );
  }

  const displayUrl = `winterhunter.vercel.app/go/${product.slug}`;

  return (
    <section className="surface-card rounded-2xl overflow-hidden">
      <div className="px-4 py-2.5 bg-[#070A12]/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="font-mono text-xs text-slate-300 truncate">{displayUrl}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onCopyBridge(product.slug)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-white"
          >
            <Copy className="w-3 h-3" />
            Copy
          </button>
          <button
            type="button"
            onClick={() => onOpenModal(product)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#00F0FF]/12 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/35 text-[11px] font-medium text-[#00F0FF]"
          >
            <ArrowUpRight className="w-3 h-3" />
            Open
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
        <div className="w-20 shrink-0 rounded-xl overflow-hidden border border-slate-700/70">
          <PinArtwork
            src={product.imageUrl}
            alt={product.productName}
            title={product.productName}
            tone={product.fallbackTone}
            aspectClass="aspect-[2/3]"
          />
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
          <h3 className="font-display text-base font-semibold text-white truncate">
            {product.productName}
          </h3>
          <p className="text-[11px] text-slate-400">
            Amazon Associate Link · {product.amazonTag || 'Tag pending'}
            {product.priceInr > 0 ? ` · ${formatInr(product.priceInr)}` : ''}
          </p>
          <button
            type="button"
            onClick={() => onContinueClick(product)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-[#070A12] text-xs font-semibold transition-colors"
          >
            Continue to Amazon.in
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

interface BridgePreviewModalProps {
  product: AffiliateProduct | null;
  onClose: () => void;
  onContinueClick: (product: AffiliateProduct) => void;
}

export function BridgePreviewModal({
  product,
  onClose,
  onContinueClick,
}: BridgePreviewModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bridge-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[#0E1422] border border-[#00F0FF]/40 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-[#070A12] border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-mono text-xs text-slate-300 truncate">/go/{product.slug}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-center">
          <div className="flex flex-col items-center gap-2">
            <LogoMark className="w-11 h-11" />
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Amazon.in Link
            </span>
          </div>

          <h2 id="bridge-modal-title" className="font-display text-lg font-semibold text-white">
            {product.productName}
          </h2>

          {product.priceInr > 0 && (
            <p className="font-mono text-sm text-[#F59E0B] tabular-nums">
              {formatInr(product.priceInr)}
            </p>
          )}

          <button
            type="button"
            onClick={() => onContinueClick(product)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-[#070A12] text-sm font-semibold transition-colors"
          >
            Continue to Amazon.in
            <ExternalLink className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-slate-500">
            As an Amazon Associate, I earn from qualifying purchases.
          </p>
        </div>
      </div>
    </div>
  );
}
