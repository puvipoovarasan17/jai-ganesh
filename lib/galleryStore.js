import { BlobNotFoundError, del, get, put } from '@vercel/blob';
import {
  createEmptyManifest,
  createEmptySectionState,
  GALLERY_SECTIONS,
  resolveSectionPhotos,
} from './galleryDefaults';
import { isStorageConfigured } from './galleryAuth';

const MANIFEST_PATHNAME = 'cms/gallery-manifest.json';

export function isValidSection(section) {
  return (
    section === GALLERY_SECTIONS.EXPERIENCE || section === GALLERY_SECTIONS.CELEBRATIONS
  );
}

export async function readGalleryManifest() {
  if (!isStorageConfigured()) {
    return createEmptyManifest();
  }

  try {
    const result = await get(MANIFEST_PATHNAME, {
      access: 'public',
      useCache: false,
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return createEmptyManifest();
    }
    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text);
    return {
      ...createEmptyManifest(),
      ...parsed,
      [GALLERY_SECTIONS.EXPERIENCE]: {
        ...createEmptySectionState(),
        ...(parsed?.[GALLERY_SECTIONS.EXPERIENCE] || {}),
      },
      [GALLERY_SECTIONS.CELEBRATIONS]: {
        ...createEmptySectionState(),
        ...(parsed?.[GALLERY_SECTIONS.CELEBRATIONS] || {}),
      },
    };
  } catch (error) {
    if (error instanceof BlobNotFoundError || error?.name === 'BlobNotFoundError') {
      return createEmptyManifest();
    }
    console.warn('Notice: Could not read gallery manifest, using defaults:', error?.message);
    return createEmptyManifest();
  }
}

export async function writeGalleryManifest(manifest) {
  const nextManifest = {
    ...manifest,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  await put(MANIFEST_PATHNAME, JSON.stringify(nextManifest), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });

  return nextManifest;
}

export function ensureOrderInitialized(section, manifest) {
  const currentState = manifest[section] || createEmptySectionState();
  if (Array.isArray(currentState.order) && currentState.order.length > 0) {
    return currentState;
  }
  const { photos } = resolveSectionPhotos(section, manifest);
  return {
    ...currentState,
    order: photos.map((p) => String(p.id)),
  };
}

export async function deleteBlobImageIfOwned(url) {
  if (!url || typeof url !== 'string') return;
  if (!url.includes('.blob.vercel-storage.com/')) return;
  try {
    await del(url);
  } catch (err) {
    console.warn('Notice: Failed to delete blob object:', err?.message);
  }
}
