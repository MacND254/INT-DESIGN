'use client';

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image.'));
    };
    img.src = url;
  });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export PNG image.'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      0.95
    );
  });
}

/**
 * Enhances brightness, contrast, and color vibrancy and caps resolution
 * so camera captures and uploads look crisp without excessive payload size.
 */
export async function enhanceProductImage(
  input: Blob,
  maxDimension = 1400
): Promise<Blob> {
  const img = await loadImageFromBlob(input);
  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.filter = 'brightness(1.06) contrast(1.08) saturate(1.08)';
  ctx.drawImage(img, 0, 0, width, height);
  ctx.filter = 'none';

  return canvasToPngBlob(canvas);
}

/**
 * Crops excess transparent padding around the cutout subject, keeping a 4% margin
 * so the product fills catalogue cards cleanly.
 */
async function trimTransparentMargins(pngBlob: Blob): Promise<Blob> {
  const img = await loadImageFromBlob(pngBlob);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return pngBlob;

  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 16) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return pngBlob;
  }

  const subjectW = maxX - minX + 1;
  const subjectH = maxY - minY + 1;
  const pad = Math.round(Math.max(subjectW, subjectH) * 0.04);

  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, subjectW + pad * 2);
  const sh = Math.min(height - sy, subjectH + pad * 2);

  const trimmed = document.createElement('canvas');
  trimmed.width = sw;
  trimmed.height = sh;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) return pngBlob;

  tCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  return canvasToPngBlob(trimmed);
}

/**
 * Enhances the input image, removes its background into a transparent PNG,
 * and trims transparent margins around the product.
 */
export async function processProductImage(
  input: Blob,
  onStage?: (stage: string) => void
): Promise<File> {
  onStage?.('Enhancing image...');
  const enhanced = await enhanceProductImage(input);

  onStage?.('Removing background...');
  const bgModuleUrl = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm';
  const { removeBackground } = (await import(
    /* webpackIgnore: true */ bgModuleUrl
  )) as {
    removeBackground: (
      image: Blob,
      config?: { output?: { format?: string; quality?: number } }
    ) => Promise<Blob>;
  };
  const cutoutBlob = await removeBackground(enhanced, {
    output: {
      format: 'image/png',
      quality: 0.95,
    },
  });

  onStage?.('Polishing cutout...');
  const finalBlob = await trimTransparentMargins(cutoutBlob);
  return new File([finalBlob], `product-${Date.now()}.png`, { type: 'image/png' });
}
