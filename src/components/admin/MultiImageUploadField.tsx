'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Camera,
  Loader2,
  X,
  SwitchCamera,
  Sparkles,
  Star,
  Plus,
} from 'lucide-react';
import { enhanceProductImage, processProductImage } from '@/lib/image-processing';

interface MultiImageUploadFieldProps {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  enableCamera?: boolean;
  autoRemoveBackground?: boolean;
}

export function MultiImageUploadField({
  label,
  value,
  onChange,
  enableCamera = false,
  autoRemoveBackground = false,
}: MultiImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState<string>('Uploading...');
  const [removeBg, setRemoveBg] = useState(autoRemoveBackground);
  const [err, setErr] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState('');

  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackInputRef = useRef<HTMLInputElement | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    return () => stopCameraStream();
  }, []);

  const startCameraStream = async (mode: 'environment' | 'user') => {
    stopCameraStream();
    setErr(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraOpen(false);
      fallbackInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch {
      setCameraOpen(false);
      setErr('Camera access was blocked or unavailable. Falling back to device camera picker.');
      fallbackInputRef.current?.click();
    }
  };

  const openCamera = async () => {
    setCameraOpen(true);
    await startCameraStream(facingMode);
  };

  const closeCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
  };

  const toggleFacingMode = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    await startCameraStream(next);
  };

  const uploadSingleBlob = async (
    rawBlob: Blob,
    originalName = 'image.png',
    prefix = ''
  ): Promise<string> => {
    let fileToUpload: File;

    if (removeBg) {
      fileToUpload = await processProductImage(rawBlob, (stage) =>
        setStatusText(`${prefix}${stage}`)
      );
    } else if (enableCamera) {
      setStatusText(`${prefix}Enhancing image...`);
      const enhanced = await enhanceProductImage(rawBlob);
      fileToUpload = new File([enhanced], `enhanced-${Date.now()}.png`, { type: 'image/png' });
    } else if (rawBlob instanceof File) {
      fileToUpload = rawBlob;
    } else {
      fileToUpload = new File([rawBlob], originalName, {
        type: rawBlob.type || 'image/png',
      });
    }

    setStatusText(`${prefix}Uploading...`);
    const form = new FormData();
    form.append('file', fileToUpload);
    const res = await fetch('/api/upload', { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed.');
    return String(data.url);
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    setErr(null);
    const uploaded: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const prefix = files.length > 1 ? `[${i + 1}/${files.length}] ` : '';
        const url = await uploadSingleBlob(files[i], files[i].name, prefix);
        uploaded.push(url);
      }
      onChange([...value, ...uploaded]);
    } catch (error: any) {
      if (uploaded.length > 0) {
        onChange([...value, ...uploaded]);
      }
      setErr(error.message || 'Image processing or upload failed.');
    } finally {
      setUploading(false);
      setStatusText('Uploading...');
    }
  };

  const captureFromVideo = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    closeCamera();

    const capturedBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 0.95)
    );
    if (!capturedBlob) {
      setErr('Failed to capture photo from camera.');
      return;
    }

    setUploading(true);
    setErr(null);
    try {
      const url = await uploadSingleBlob(capturedBlob, `camera-${Date.now()}.png`);
      onChange([...value, url]);
    } catch (error: any) {
      setErr(error.message || 'Failed to upload captured photo.');
    } finally {
      setUploading(false);
      setStatusText('Uploading...');
    }
  };

  const addUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setUrlInput('');
  };

  const removeAt = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const copy = [...value];
    const [picked] = copy.splice(idx, 1);
    onChange([picked, ...copy]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300">
          {label} ({value.length} uploaded)
        </label>

        {autoRemoveBackground && (
          <label className="inline-flex items-center gap-1.5 text-[11px] text-luxury-gold cursor-pointer">
            <input
              type="checkbox"
              checked={removeBg}
              onChange={(e) => setRemoveBg(e.target.checked)}
              disabled={uploading}
            />
            <Sparkles className="w-3 h-3" />
            <span>Enhance &amp; remove background</span>
          </label>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-luxury-gold/50 bg-luxury-gold/10 hover:bg-luxury-gold/20 text-luxury-gold text-xs font-semibold cursor-pointer">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>{uploading ? statusText : 'Upload Multiple Images'}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="hidden"
            disabled={uploading}
          />
        </label>

        {enableCamera && (
          <>
            <button
              type="button"
              onClick={openCamera}
              disabled={uploading}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-semibold disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Take Photo</span>
            </button>
            <input
              ref={fallbackInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFiles}
              className="hidden"
              disabled={uploading}
            />
          </>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addUrl();
            }
          }}
          placeholder="Or paste image URL (/images/seed/... or https://...)"
          className="flex-1 px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-xs text-white focus:outline-none focus:border-luxury-gold"
        />
        <button
          type="button"
          onClick={addUrl}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-neutral-700 hover:border-luxury-gold text-xs text-neutral-200"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {err && <p className="text-[11px] text-red-400">{err}</p>}

      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {value.map((url, idx) => (
            <div
              key={`${url.slice(0, 40)}-${idx}`}
              className="relative group rounded-lg border border-neutral-800 overflow-hidden aspect-[4/3] flex items-center justify-center p-1.5"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3f4f6 75%), linear-gradient(-45deg, transparent 75%, #f3f4f6 75%)',
                backgroundSize: '12px 12px',
                backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
                backgroundColor: '#ffffff',
              }}
            >
              <img src={url} alt={`Product ${idx + 1}`} className="max-h-full max-w-full object-contain" />
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-luxury-black/85 text-luxury-gold text-[9px] font-semibold uppercase">
                  Main
                </span>
              )}
              <div className="absolute top-1 right-1 flex gap-1 opacity-95">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => makePrimary(idx)}
                    title="Set as main image"
                    className="p-1 rounded bg-black/75 text-luxury-gold hover:bg-black"
                  >
                    <Star className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  title="Remove image"
                  className="p-1 rounded bg-black/75 text-red-400 hover:bg-black"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-luxury-gold/40 bg-neutral-950 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-luxury-gold">
                <Camera className="w-4 h-4" />
                <span>Capture Product Photo</span>
              </div>
              <button
                type="button"
                onClick={closeCamera}
                className="text-neutral-400 hover:text-white"
                aria-label="Close camera"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black aspect-[4/3] flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {!cameraReady && (
                <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-300 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-luxury-gold" />
                  <span>Starting camera...</span>
                </div>
              )}
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleFacingMode}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-neutral-700 text-xs text-neutral-200 hover:border-luxury-gold"
              >
                <SwitchCamera className="w-4 h-4" />
                <span>Flip Camera</span>
              </button>

              <button
                type="button"
                onClick={captureFromVideo}
                disabled={!cameraReady}
                className="px-5 py-2.5 rounded-lg bg-luxury-gold hover:bg-luxury-gold-light text-luxury-black text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
              >
                Capture &amp; Enhance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
