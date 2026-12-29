'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Camera, Loader2, X, SwitchCamera, Sparkles } from 'lucide-react';
import { enhanceProductImage, processProductImage } from '@/lib/image-processing';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  enableCamera?: boolean;
  autoRemoveBackground?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  enableCamera = false,
  autoRemoveBackground = false,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState<string>('Uploading...');
  const [removeBg, setRemoveBg] = useState(autoRemoveBackground);
  const [err, setErr] = useState<string | null>(null);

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

  const processAndUploadBlob = async (rawBlob: Blob, originalName = 'image.png') => {
    setUploading(true);
    setErr(null);

    try {
      let fileToUpload: File;

      if (removeBg) {
        fileToUpload = await processProductImage(rawBlob, (stage) => setStatusText(stage));
      } else if (enableCamera) {
        setStatusText('Enhancing image...');
        const enhanced = await enhanceProductImage(rawBlob);
        fileToUpload = new File([enhanced], `enhanced-${Date.now()}.png`, { type: 'image/png' });
      } else if (rawBlob instanceof File) {
        fileToUpload = rawBlob;
      } else {
        fileToUpload = new File([rawBlob], originalName, {
          type: rawBlob.type || 'image/png',
        });
      }

      setStatusText('Uploading...');
      const form = new FormData();
      form.append('file', fileToUpload);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      onChange(data.url);
    } catch (error: any) {
      setErr(error.message || 'Image processing or upload failed.');
    } finally {
      setUploading(false);
      setStatusText('Uploading...');
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processAndUploadBlob(file, file.name);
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

    await processAndUploadBlob(capturedBlob, `camera-${Date.now()}.png`);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300">
          {label}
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

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/seed/... or https://..."
          className="flex-1 px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-xs text-white focus:outline-none focus:border-luxury-gold"
        />

        <div className="flex gap-2 shrink-0">
          <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-luxury-gold/50 bg-luxury-gold/10 hover:bg-luxury-gold/20 text-luxury-gold text-xs font-semibold cursor-pointer">
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{uploading ? statusText : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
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
                onChange={handleFile}
                className="hidden"
                disabled={uploading}
              />
            </>
          )}
        </div>
      </div>

      {err && <p className="text-[11px] text-red-400">{err}</p>}

      {value && (
        <div
          className="w-32 h-24 rounded-lg border border-neutral-800 overflow-hidden flex items-center justify-center p-1.5"
          style={{
            backgroundImage:
              'linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3f4f6 75%), linear-gradient(-45deg, transparent 75%, #f3f4f6 75%)',
            backgroundSize: '14px 14px',
            backgroundPosition: '0 0, 0 7px, 7px -7px, -7px 0',
            backgroundColor: '#ffffff',
          }}
        >
          <img src={value} alt="Preview" className="max-h-full max-w-full object-contain" />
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
