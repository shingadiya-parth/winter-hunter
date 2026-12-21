import { useState } from 'react';
import {
  ShieldCheck,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  Search,
  Link2,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AffiliateProduct } from '../types/dashboard';
import { formatInr } from '../data/seasonalData';

interface ProductLinkVaultTabProps {
  products: AffiliateProduct[];
  defaultAmazonTag: string;
  onAddProduct: (name: string, slug: string, priceInr: number, affiliateUrl: string) => void;
  onUpdateUrl: (productId: string, url: string) => void;
  onToggleDisclosure: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onCopyBridgeUrl: (slug: string) => void;
  onPreviewBridge: (product: AffiliateProduct) => void;
}

export function ProductLinkVaultTab({
  products,
  defaultAmazonTag,
  onAddProduct,
  onUpdateUrl,
  onToggleDisclosure,
  onDeleteProduct,
  onCopyBridgeUrl,
  onPreviewBridge,
}: ProductLinkVaultTabProps) {
  const [search, setSearch] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q || p.productName.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' ? true : statusFilter === 'verified' ? p.verified : !p.verified;
    return matchesQuery && matchesStatus;
  });

  const verifiedCount = products.filter((p) => p.verified).length;

  const handleCopyBridge = (slug: string) => {
    onCopyBridgeUrl(slug);
    setCopiedSlug(slug);
    window.setTimeout(() => {
      setCopiedSlug((prev) => (prev === slug ? null : prev));
    }, 1800);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const slug = newName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    onAddProduct(newName.trim(), slug || `item-${Date.now()}`, Number(newPrice) || 0, newUrl.trim());
    setNewName('');
    setNewPrice('');
    setNewUrl('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#0E1422] border border-slate-800/90 overflow-x-auto no-scrollbar max-w-full">
          {(
            [
              { id: 'all', label: `All (${products.length})` },
              { id: 'verified', label: `Verified (${verifiedCount})` },
              { id: 'pending', label: `Pending (${products.length - verifiedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {products.length > 0 && (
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
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#00F0FF] text-[#070A12] text-sm font-semibold hover:bg-[#38BDF8] hover:shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            Add Link
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="surface-card rounded-2xl border-[#00F0FF]/35 p-4 sm:p-5 space-y-3"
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
              type="number"
              min={0}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Price (₹ INR)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
            />
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder={
                defaultAmazonTag
                  ? `https://amazon.in/dp/...?tag=${defaultAmazonTag}`
                  : 'https://amazon.in/dp/...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/90 font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#00F0FF] text-[#070A12] text-sm font-semibold hover:bg-[#38BDF8]"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Empty Visual State */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 flex items-center justify-center shadow-[0_0_32px_rgba(56,189,248,0.16)]">
            <Link2 className="w-7 h-7 text-[#38BDF8]" strokeWidth={1.8} />
          </div>
          <h3 className="font-display text-lg font-semibold text-white">No Affiliate Links Yet</h3>
          <button
            type="button"
            onClick={() => {
              if (products.length > 0) {
                setStatusFilter('all');
                setSearch('');
              } else {
                setShowAdd(true);
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#38BDF8]/12 hover:bg-[#38BDF8]/20 border border-[#38BDF8]/40 text-[#38BDF8] text-sm font-semibold transition-all"
          >
            <Plus className="w-4 h-4" />
            {products.length > 0 ? 'Show All' : 'Add Product'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((product) => {
            const bridgePath = `/go/${product.slug}`;
            const isCopied = copiedSlug === product.slug;

            return (
              <article
                key={product.id}
                className="group surface-card glow-card-ice rounded-2xl p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-white">
                      {product.productName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs">
                      {product.priceInr > 0 && (
                        <span className="font-mono text-[#F59E0B] tabular-nums">
                          {formatInr(product.priceInr)}
                        </span>
                      )}
                      {product.verified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {product.amazonTag}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#F59E0B] font-medium">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Tag Required
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteProduct(product.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/12 transition-colors"
                    aria-label={`Delete ${product.productName}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative">
                  <Link2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={product.affiliateUrl}
                    onChange={(e) => onUpdateUrl(product.id, e.target.value)}
                    placeholder="https://www.amazon.in/dp/...?tag=your-tag"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#070A12] border border-slate-700/80 font-mono text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-[#00F0FF]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => onToggleDisclosure(product.id)}
                      className={`font-medium ${
                        product.disclosureAdded ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {product.disclosureAdded ? 'Disclosure ✓' : 'Add Disclosure'}
                    </button>
                    <span className="font-mono text-[#38BDF8]">{bridgePath}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyBridge(product.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition-colors"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewBridge(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00F0FF]/12 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/35 text-xs font-medium text-[#00F0FF] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Preview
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
