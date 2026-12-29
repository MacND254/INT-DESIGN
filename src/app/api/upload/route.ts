import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import crypto from 'node:crypto';
import { requireAdminApi } from '@/lib/auth';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 });
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be smaller than 8 MB.' }, { status: 400 });
    }

    // 1. Vercel Blob (preferred for serverless hosting)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const blob = await put(`aurelia/${Date.now()}-${safeName}`, file, {
        access: 'public',
      });
      return NextResponse.json({ url: blob.url, provider: 'vercel-blob' });
    }

    // 2. Cloudinary signed upload if configured
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      const bytes = Buffer.from(await file.arrayBuffer());
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = 'aurelia-interiors';
      const sigPayload = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
      const signature = crypto.createHash('sha1').update(sigPayload).digest('hex');

      const cloudForm = new FormData();
      cloudForm.append('file', new Blob([bytes], { type: file.type }), file.name);
      cloudForm.append('api_key', process.env.CLOUDINARY_API_KEY);
      cloudForm.append('timestamp', String(timestamp));
      cloudForm.append('folder', folder);
      cloudForm.append('signature', signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: cloudForm }
      );
      const data = await res.json();
      if (!res.ok || !data.secure_url) {
        return NextResponse.json(
          { error: data.error?.message || 'Cloudinary upload failed.' },
          { status: 500 }
        );
      }
      return NextResponse.json({ url: data.secure_url, provider: 'cloudinary' });
    }

    // 3. Serverless-safe Data URI fallback (no local disk writes)
    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
    return NextResponse.json({ url: dataUrl, provider: 'inline-data-uri' });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}
