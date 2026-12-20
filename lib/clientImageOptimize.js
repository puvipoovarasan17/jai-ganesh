const MAX_DIMENSION = 2048;
const JPEG_QUALITY = 0.88;
const PASSTHROUGH_BYTES = 1.2 * 1024 * 1024;
const MAX_FINAL_BYTES = 4.2 * 1024 * 1024;

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read image "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode optimized image.'));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

/**
 * Optimizes large camera images on the client before upload so faces stay crisp
 * while keeping individual requests safely under Vercel's 4.5MB body limit.
 */
export async function optimizeImageForUpload(file) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  // Keep small files and animated GIFs untouched
  if (file.type === 'image/gif' || file.size <= PASSTHROUGH_BYTES) {
    return file;
  }

  let width = 0;
  let height = 0;
  let source = null;
  let shouldCloseBitmap = false;

  try {
    if (typeof createImageBitmap === 'function') {
      try {
        source = await createImageBitmap(file, { imageOrientation: 'from-image' });
        shouldCloseBitmap = true;
      } catch {
        source = await loadImageElement(file);
      }
    } else {
      source = await loadImageElement(file);
    }

    width = source.width;
    height = source.height;

    const longestSide = Math.max(width, height);
    const scale = longestSide > MAX_DIMENSION ? MAX_DIMENSION / longestSide : 1;
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const outputType = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    let quality = JPEG_QUALITY;
    let blob = await canvasToBlob(canvas, outputType, quality);

    while (blob.size > MAX_FINAL_BYTES && quality > 0.65) {
      quality -= 0.08;
      blob = await canvasToBlob(canvas, outputType, quality);
    }

    if (blob.size > MAX_FINAL_BYTES) {
      throw new Error(`Image "${file.name}" is still too large after compression.`);
    }

    // If compression didn't reduce size and original was already under limit, keep original
    if (blob.size >= file.size && file.size <= MAX_FINAL_BYTES) {
      return file;
    }

    const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    return new File([blob], `${baseName}.${ext}`, { type: outputType });
  } finally {
    if (shouldCloseBitmap && source && typeof source.close === 'function') {
      source.close();
    }
  }
}

export function cleanTitleFromFilename(filename) {
  if (!filename) return '';
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const spaced = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!spaced || /^(img|dsc|pxl|screenshot|photo|wa)\s*\d+/i.test(spaced)) {
    return '';
  }
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
