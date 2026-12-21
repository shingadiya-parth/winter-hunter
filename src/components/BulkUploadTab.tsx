import { useRef, useState } from 'react';
import { UploadCloud, Trash2, CalendarClock, CheckCircle2, ImagePlus } from 'lucide-react';
import type { PromptCard, UploadedPinImage } from '../types/dashboard';
import { PinArtwork } from './PinArtwork';

interface BulkUploadTabProps {
  uploads: UploadedPinImage[];
  availablePrompts: PromptCard[];
  onAddUploads: (files: UploadedPinImage[]) => void;
  onChangeSlug: (uploadId: string, newSlug: string) => void;
  onDeleteUpload: (uploadId: string) => void;
  onScheduleAllReady: () => void;
}

export function BulkUploadTab({
  uploads,
  availablePrompts,
  onAddUploads,
  onChangeSlug,
  onDeleteUpload,
  onScheduleAllReady,
}: BulkUploadTabProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const processFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const created: UploadedPinImage[] = files.map((file, idx) => {
      const targetPrompt =
        availablePrompts.length > 0
          ? availablePrompts[idx % availablePrompts.length]
          : null;
      const previewUrl = file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : undefined;
      const kb = Math.max(1, Math.round(file.size / 1024));
      return {
        id: `up-${Date.now()}-${idx}`,
        filename: file.name,
        slug: targetPrompt
          ? targetPrompt.slug
          : file.name
              .replace(/\.[^.]+$/, '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-'),
        matchedProductName: targetPrompt ? targetPrompt.productName : file.name,
        dimensions: '1000 × 1500 px',
        fileSizeLabel: `${kb} KB`,
        status: 'Ready to Post',
        previewUrl,
        fallbackTone: idx % 2 === 0 ? 'cyan' : 'amber',
        uploadedAt: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
    });
    onAddUploads(created);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const readyCount = uploads.filter((u) => u.status === 'Ready to Post').length;

  return (
    <div className="space-y-5">
      {/* Compact Visual Drop Zone */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        className={`group w-full rounded-2xl border-2 border-dashed p-8 sm:p-12 flex flex-col items-center justify-center text-center gap-3 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
          dragging
            ? 'border-[#00F0FF] bg-[#00F0FF]/10 scale-[1.005]'
            : 'border-slate-700/80 bg-[#0E1422] hover:border-[#00F0FF]/60 hover:bg-[#11182A]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => processFiles(e.target.files)}
        />

        <span className="icon-chip w-16 h-16 bg-[#00F0FF]/12 border border-[#00F0FF]/35 text-[#00F0FF] shadow-[0_0_28px_rgba(0,240,255,0.18)]">
          <UploadCloud className="w-8 h-8" strokeWidth={1.7} />
        </span>

        <span className="font-display text-lg font-semibold text-white">
          Upload 20–30 Images (1000×1500 px)
        </span>

        <span className="inline-flex items-center gap-2 mt-1 px-5 py-2.5 rounded-xl bg-[#00F0FF] text-[#070A12] text-sm font-semibold group-hover:bg-[#38BDF8] transition-colors">
          <ImagePlus className="w-4 h-4" />
          Choose Files
        </span>
      </button>

      {/* Queue Controls */}
      {uploads.length > 0 && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {uploads.length} Files · {readyCount} Ready
          </span>

          {readyCount > 0 && (
            <button
              type="button"
              onClick={onScheduleAllReady}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-[#070A12] text-xs font-semibold transition-all whitespace-nowrap shrink-0"
            >
              <CalendarClock className="w-4 h-4" />
              Queue All ({readyCount})
            </button>
          )}
        </div>
      )}

      {/* Uploaded Thumbnails */}
      {uploads.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {uploads.map((item) => (
            <article
              key={item.id}
              className="group surface-card glow-card-cyan rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="relative border-b border-slate-800/80">
                <PinArtwork
                  src={item.previewUrl}
                  alt={item.matchedProductName}
                  title={item.filename}
                  tone={item.fallbackTone}
                  aspectClass="aspect-[2/3]"
                />
                <span className="absolute bottom-2 left-2 font-mono text-[10px] px-2 py-0.5 rounded bg-[#070A12]/80 text-white border border-slate-700/70">
                  {item.fileSizeLabel}
                </span>
              </div>

              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 font-medium truncate ${
                      item.status === 'Ready to Post' ? 'text-emerald-400' : 'text-[#38BDF8]'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    {item.status === 'Ready to Post' ? 'Ready' : 'Scheduled'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteUpload(item.id)}
                    className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/12 transition-colors"
                    aria-label={`Remove ${item.filename}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <select
                  value={item.slug}
                  onChange={(e) => onChangeSlug(item.id, e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-[#070A12] border border-slate-700/80 text-[11px] font-mono text-[#38BDF8] focus:outline-none focus:border-[#00F0FF]"
                >
                  {availablePrompts.map((p) => (
                    <option key={p.id} value={p.slug}>
                      /go/{p.slug}
                    </option>
                  ))}
                  {!availablePrompts.some((p) => p.slug === item.slug) && (
                    <option value={item.slug}>/go/{item.slug}</option>
                  )}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
