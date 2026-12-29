'use client';

import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr(null);

    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      onChange(data.url);
    } catch (error: any) {
      setErr(error.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-300">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/seed/... or https://..."
          className="flex-1 px-3 py-2 rounded-lg border border-neutral-800 bg-luxury-black text-xs text-white focus:outline-none focus:border-luxury-gold"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-luxury-gold/50 bg-luxury-gold/10 hover:bg-luxury-gold/20 text-luxury-gold text-xs font-semibold cursor-pointer shrink-0">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" disabled={uploading} />
        </label>
      </div>

      {err && <p className="text-[11px] text-red-400">{err}</p>}

      {value && (
        <div className="w-28 h-20 rounded-lg border border-neutral-800 bg-white overflow-hidden flex items-center justify-center p-1">
          <img src={value} alt="Preview" className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </div>
  );
}
