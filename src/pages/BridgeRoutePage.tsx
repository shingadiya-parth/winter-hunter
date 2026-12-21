import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ExternalLink,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import { LogoMark } from '../components/LogoMark';
import {
  fetchProductBySlug,
  sanitizeExternalUrl,
  type FirestoreProductDoc,
} from '../services/firestoreService';
import { formatInr } from '../data/seasonalData';

interface BridgeRoutePageProps {
  slug: string;
  cachedProducts: FirestoreProductDoc[];
  onBackHome: () => void;
}

export function BridgeRoutePage({
  slug,
  cachedProducts,
  onBackHome,
}: BridgeRoutePageProps) {
  const [product, setProduct] = useState<FirestoreProductDoc | null>(() => {
    return cachedProducts.find((p) => p.slug === slug) ?? null;
  });
  const [loading, setLoading] = useState<boolean>(
    () => !cachedProducts.some((p) => p.slug === slug)
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const localMatch = cachedProducts.find((p) => p.slug === slug) ?? null;
    if (localMatch) {
      setProduct(localMatch);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetchProductBySlug(slug)
      .then((found) => {
        if (!active) return;
        if (found) {
          setProduct(found);
          setError(null);
        } else if (!localMatch) {
          setProduct(null);
          setError('not_found');
        }
      })
      .catch(() => {
        if (!active) return;
        if (!localMatch) {
          setError('fetch_error');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, cachedProducts]);

  const safeHref = product ? sanitizeExternalUrl(product.amazonLink) : null;

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#00F0FF] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </button>

          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <Lock className="w-3 h-3 text-emerald-400" />
            /go/{slug}
          </span>
        </div>

        <main className="surface-card rounded-3xl p-6 sm:p-8 text-center space-y-6 border-[#00F0FF]/25 shadow-[0_0_50px_-20px_rgba(0,240,255,0.28)]">
          <div className="flex flex-col items-center gap-3">
            <LogoMark className="w-12 h-12" />
            <div>
              <p className="font-display text-sm font-bold tracking-[0.08em] text-white">
                WINTER HUNTER
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Amazon India Affiliate Link
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-10 flex flex-col items-center gap-3 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#00F0FF]" />
              <p className="text-xs font-mono">Loading product...</p>
            </div>
          ) : !product || error === 'not_found' ? (
            <div className="py-6 space-y-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h1 className="font-display text-xl font-bold text-white">
                  Product Link Not Found
                </h1>
                <p className="text-xs text-slate-400 font-mono">/go/{slug}</p>
              </div>
              <button
                type="button"
                onClick={onBackHome}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#00F0FF] hover:bg-[#38BDF8] text-[#070A12] text-sm font-semibold transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs text-[#38BDF8] font-medium">{product.category}</p>
                <h1 className="font-display text-2xl font-bold text-white leading-snug">
                  {product.name}
                </h1>
                {product.priceInr && product.priceInr > 0 ? (
                  <p className="font-mono text-base font-semibold text-[#F59E0B] tabular-nums">
                    {formatInr(product.priceInr)}
                  </p>
                ) : null}
              </div>

              {safeHref ? (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F59E0B] hover:bg-amber-400 text-[#070A12] text-sm font-bold shadow-[0_0_24px_rgba(245,158,11,0.3)] transition-all"
                >
                  Continue to Amazon.in
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-xs text-rose-300">
                  Amazon.in destination link is not configured yet for this slug.
                </div>
              )}

              <div className="pt-4 border-t border-slate-800/90 text-left space-y-2">
                <p className="text-[11px] font-semibold text-slate-300">
                  Amazon India Affiliate Disclosure
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  As an Amazon Associate, Winter Hunter earns from qualifying purchases at no extra
                  cost to you. Product prices and availability on Amazon.in are accurate at the time
                  of viewing and are subject to change.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
