import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  downloadMediaFile,
  formatBytes,
  getFileExtension,
  getFileName,
  getMediaKind,
  resolveMediaUrl,
  validateMediaFile,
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

  const [blobSrc, setBlobSrc] = useState<string | null>(null);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setMediaFailed(false);
    setBlobSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [resolved, open]);

  useEffect(() => {
    return () => {
      if (blobSrc) URL.revokeObjectURL(blobSrc);
    };
  }, [blobSrc]);

  const tryAuthenticatedFallback = async () => {
    if (!resolved || blobSrc) {
      setMediaFailed(true);
      return;
    }
    try {
      const token = sessionStorage.getItem('politex_access_token');
      const res = await fetch(resolved, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Load failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setBlobSrc(url);
      setMediaFailed(false);
    } catch {
      setMediaFailed(true);
    }
  };

  const handleDownload = async () => {
    if (!resolved) return;
    setDownloading(true);
    try {
      await downloadMediaFile(resolved, getFileName(resolved));
    } finally {
      setDownloading(false);
    }
  };

  const activeSrc = blobSrc || resolved;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={resolved ? getFileName(resolved) : undefined}
      maxWidth="max-w-4xl"
    >
      {!resolved || !activeSrc ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Media manzili mavjud emas.
        </p>
      ) : (
        <div className="space-y-4">
          {kind === 'image' && !mediaFailed && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-950">
              <img
                src={activeSrc}
                alt={title}
                onError={() => void tryAuthenticatedFallback()}
                className="mx-auto max-h-[65vh] w-auto rounded-xl object-contain"
              />
            </div>
          )}

          {kind === 'pdf' && !mediaFailed && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
              <iframe
                src={activeSrc}
                title={title}
                onError={() => void tryAuthenticatedFallback()}
                className="h-[60vh] w-full sm:h-[65vh]"
              />
            </div>
          )}

          {kind === 'video' && !mediaFailed && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black dark:border-slate-800">
              <video
                src={activeSrc}
                controls
                onError={() => void tryAuthenticatedFallback()}
                className="mx-auto max-h-[65vh] w-full"
              />
            </div>
          )}

          {kind === 'audio' && !mediaFailed && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                <Music className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {getFileName(resolved)}
              </p>
              <audio
                src={activeSrc}
                controls
                onError={() => void tryAuthenticatedFallback()}
                className="w-full max-w-md"
              />
            </div>
          )}

          {(mediaFailed ||
            !['image', 'pdf', 'video', 'audio'].includes(kind)) && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center sm:p-10 dark:border-slate-800 dark:bg-slate-950">
              {mediaFailed ? (
                <AlertCircle className="h-12 w-12 text-amber-500" />
              ) : kind === 'archive' ? (
                <FileArchive className="h-12 w-12 text-amber-500" />
              ) : (
                <FileText className="h-12 w-12 text-indigo-500" />
              )}
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {getFileName(resolved)}
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                {mediaFailed
                  ? "Brauzerda to'g'ridan-to'g'ri ko'rsatib bo'lmadi. Faylni yuklab oling yoki yangi oynada oching."
                  : `${ext || 'FAYL'} formatini yangi oynada ochish yoki yuklab olish mumkin.`}
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse items-stretch justify-end gap-2.5 sm:flex-row sm:items-center">
            <a
              href={activeSrc}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-4 w-4" />
              Yangi oynada ochish
            </a>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Yuklab olish
            </button>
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
  maxSizeMb = 20,
  label = 'Faylni shu yerga tashlang yoki tanlang',
  hint = 'PDF, DOC, DOCX, ZIP, PNG, JPG, TXT (maks. 20 MB)',
}: {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept?: string;
  maxSizeMb?: number;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const previewUrl = React.useMemo(() => {
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file]);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelect = (chosen: File | null) => {
    setValidationError(null);
    if (!chosen) {
      onFileSelect(null);
      return;
    }
    const check = validateMediaFile(chosen, accept, maxSizeMb);
    if (!check.valid) {
      setValidationError(check.error || 'Fayl talablarga mos emas.');
      onFileSelect(null);
      return;
    }
    onFileSelect(chosen);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    handleSelect(dropped);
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
            handleSelect(chosen);
            e.target.value = '';
          }}
        />
        <UploadCloud className="mx-auto h-9 w-9 text-indigo-500" />
        <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {label}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      </div>

      {validationError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {file && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/70">
          <div className="flex min-w-0 items-center gap-3">
            {previewUrl && file.type.startsWith('image/') ? (
              <img
                src={previewUrl}
                alt={file.name}
                className="h-11 w-11 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                {file.type.startsWith('image/') ? (
                  <ImageIcon className="h-5 w-5" />
                ) : file.type.startsWith('video/') ? (
                  <Film className="h-5 w-5" />
                ) : file.type.startsWith('audio/') ? (
                  <Music className="h-5 w-5" />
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
              handleSelect(null);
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
