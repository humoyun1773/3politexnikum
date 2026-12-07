import React, { useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Image as ImageIcon,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  formatBytes,
  getFileExtension,
  getFileName,
  getMediaKind,
  resolveMediaUrl,
} from '@/utils/media';
import { Modal } from './UI';

export function MediaPreviewModal({
  open,
  onClose,
  fileUrl,
  title,
}: {
  open: boolean;
  onClose: () => void;
  fileUrl: string | null;
  title: string;
}) {
  const resolved = resolveMediaUrl(fileUrl);
  const kind = getMediaKind(resolved);
  const ext = getFileExtension(resolved).toUpperCase();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={resolved ? getFileName(resolved) : undefined}
      maxWidth="max-w-4xl"
    >
      {!resolved ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Media manzili mavjud emas.
        </p>
      ) : (
        <div className="space-y-4">
          {kind === 'image' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
              <img
                src={resolved}
                alt={title}
                className="mx-auto max-h-[65vh] w-auto object-contain"
              />
            </div>
          )}

          {kind === 'pdf' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
              <iframe
                src={resolved}
                title={title}
                className="h-[65vh] w-full"
              />
            </div>
          )}

          {kind !== 'image' && kind !== 'pdf' && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center dark:border-slate-800 dark:bg-slate-950">
              {kind === 'archive' ? (
                <FileArchive className="h-12 w-12 text-amber-500" />
              ) : (
                <FileText className="h-12 w-12 text-indigo-500" />
              )}
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {getFileName(resolved)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {ext || 'FAYL'} formatini brauzerda bevosita ochish yoki yuklab olish mumkin.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <a
              href={resolved}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-4 w-4" />
              Yangi oynada ochish
            </a>
            <a
              href={resolved}
              download
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Download className="h-4 w-4" />
              Yuklab olish
            </a>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function FileDropzone({
  file,
  onFileSelect,
  accept = '.pdf,.doc,.docx,.zip,.png,.jpg,.jpeg,.txt',
  label = 'Faylni shu yerga tashlang yoki tanlang',
  hint = 'PDF, DOC, DOCX, ZIP, PNG, JPG, TXT formatlari qo‘llab-quvvatlanadi',
}: {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept?: string;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const previewUrl = React.useMemo(() => {
    if (file && file.type.startsWith('image/')) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file]);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onFileSelect(dropped);
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-all ${
          dragging
            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
            : 'border-slate-200 bg-slate-50/60 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/40'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const chosen = e.target.files?.[0] || null;
            onFileSelect(chosen);
          }}
        />
        <UploadCloud className="mx-auto h-9 w-9 text-indigo-500" />
        <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {label}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      </div>

      {file && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/70">
          <div className="flex min-w-0 items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={file.name}
                className="h-11 w-11 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                {file.type.startsWith('image/') ? (
                  <ImageIcon className="h-5 w-5" />
                ) : (
                  <FileText className="h-5 w-5" />
                )}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {file.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatBytes(file.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFileSelect(null);
            }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
