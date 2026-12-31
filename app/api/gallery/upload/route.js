import crypto from 'crypto';
import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import {
  GALLERY_SECTIONS,
  getCategoriesForSection,
  getCategoryTitleByKey,
  MENU_DISH_CATEGORIES,
  resolveSectionPhotos,
} from '../../../../lib/galleryDefaults';
import { isOwnerRequestAuthenticated, isStorageConfigured } from '../../../../lib/galleryAuth';
import {
  deleteBlobImageIfOwned,
  ensureOrderInitialized,
  isValidSection,
  readGalleryManifest,
  writeGalleryManifest,
} from '../../../../lib/galleryStore';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

const ALLOWED_IMAGE_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/jpg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
  ['image/avif', 'avif'],
]);

const MAX_UPLOAD_BYTES = 4.5 * 1024 * 1024;
const ALLOWED_SPANS = new Set(['standard', 'tall', 'wide', 'featured']);
const ALLOWED_POSITIONS = new Set([
  'center 15%',
  'center 20%',
  'center 25%',
  'center center',
  'center top',
  'center bottom',
]);
const VALID_DISH_CATEGORIES = new Set(MENU_DISH_CATEGORIES);

function sanitizeSlug(name) {
  const base = (name || 'photo')
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (base || 'photo').slice(0, 48);
}

export async function POST(request) {
  const authenticated = await isOwnerRequestAuthenticated(request);
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Owner login required to upload images.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!isStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          'Cloud storage is not connected yet. Create a Public Blob Store in your Vercel Dashboard (Storage tab) to enable live photo saving.',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Invalid upload payload. Please select valid image files.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const section = String(formData.get('section') || '');
  if (!isValidSection(section)) {
    return NextResponse.json(
      { error: 'Invalid target section.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const file = formData.get('file');
  if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
    return NextResponse.json(
      { error: 'No image file provided.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const mime = (file.type || '').toLowerCase();
  const ext = ALLOWED_IMAGE_TYPES.get(mime);
  if (!ext) {
    return NextResponse.json(
      { error: 'Unsupported file type. Please upload JPG, PNG, WebP, GIF, or AVIF images.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: 'Image is too large after optimization (max 4.5MB per upload).' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawTitle = String(formData.get('title') || '').trim().slice(0, 120);
  const rawDescription = String(formData.get('description') || '').trim().slice(0, 280);
  const rawCategoryKey = String(formData.get('categoryKey') || '').trim();
  const rawTag = String(formData.get('tag') || '').trim().slice(0, 40);
  const rawGridSpan = String(formData.get('gridSpan') || 'standard').trim();
  const rawObjectPosition = String(formData.get('objectPosition') || 'center 20%').trim();
  const placement = String(formData.get('placement') || 'start').trim();
  const replaceId = String(formData.get('replaceId') || '').trim();

  const objectPosition = ALLOWED_POSITIONS.has(rawObjectPosition)
    ? rawObjectPosition
    : section === GALLERY_SECTIONS.MENU_CARDS
      ? 'center center'
      : 'center 20%';

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const pathname = `gallery/${section}/${Date.now()}-${sanitizeSlug(file.name)}.${ext}`;
    const blob = await put(pathname, buffer, {
      access: 'public',
      addRandomSuffix: true,
      contentType: mime,
    });

    const manifest = await readGalleryManifest();
    const sectionState = ensureOrderInitialized(section, manifest);

    // Replacing an existing dish photo (menu_dishes)
    if (section === GALLERY_SECTIONS.MENU_DISHES && replaceId) {
      const existing = resolveSectionPhotos(section, manifest).photos.find(
        (d) => String(d.id) === replaceId
      );
      if (existing?.image) {
        await deleteBlobImageIfOwned(existing.image);
      }

      const dishUpdates = {
        image: blob.url,
      };
      if (rawTitle) dishUpdates.name = rawTitle;
      if (formData.has('description')) dishUpdates.description = rawDescription;
      const dishCategory = String(formData.get('category') || '').trim();
      if (VALID_DISH_CATEGORIES.has(dishCategory)) dishUpdates.category = dishCategory;
      const dishType = String(formData.get('type') || '').trim();
      if (dishType === 'Veg' || dishType === 'Non-Veg') dishUpdates.type = dishType;

      sectionState.editsById = {
        ...(sectionState.editsById || {}),
        [replaceId]: {
          ...(sectionState.editsById?.[replaceId] || {}),
          ...dishUpdates,
        },
      };
      if (sectionState.customItems?.[replaceId]) {
        sectionState.customItems[replaceId] = {
          ...sectionState.customItems[replaceId],
          ...dishUpdates,
        };
      }

      manifest[section] = sectionState;
      const savedManifest = await writeGalleryManifest(manifest);
      const resolved = resolveSectionPhotos(section, savedManifest);

      return NextResponse.json(
        {
          ok: true,
          photos: resolved.photos,
          hiddenCount: resolved.hiddenCount,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const id = `custom-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    let newItem;

    if (section === GALLERY_SECTIONS.EXPERIENCE) {
      const displayTitle = rawTitle || 'Jai Ganesh Celebration';
      newItem = {
        id,
        url: blob.url,
        altText: `${displayTitle} — Jai Ganesh Catering`,
        objectPosition,
        isDefault: false,
        createdAt: new Date().toISOString(),
      };
    } else if (section === GALLERY_SECTIONS.MENU_DISHES) {
      const dishCategory = String(formData.get('category') || '').trim();
      const dishType = String(formData.get('type') || '').trim();
      newItem = {
        id,
        name: rawTitle || 'Signature Dish',
        description: rawDescription,
        category: VALID_DISH_CATEGORIES.has(dishCategory) ? dishCategory : 'Main Course',
        type: dishType === 'Non-Veg' ? 'Non-Veg' : 'Veg',
        price: '',
        image: blob.url,
        isDefault: false,
        createdAt: new Date().toISOString(),
      };
    } else if (section === GALLERY_SECTIONS.MENU_CARDS) {
      const cats = getCategoriesForSection(section);
      const validCategory =
        cats.find((c) => c.key === rawCategoryKey && c.key !== 'all') || cats[1];
      const title = rawTitle || 'Jai Ganesh Menu Card';
      newItem = {
        id,
        url: blob.url,
        title,
        category: getCategoryTitleByKey(validCategory.key, section),
        categoryKey: validCategory.key,
        tag: rawTag || 'New Menu Card',
        description:
          rawDescription || 'Official Jai Ganesh Catering & Service menu card.',
        alt: `${title} — Jai Ganesh Catering`,
        objectPosition: 'center center',
        isDefault: false,
        createdAt: new Date().toISOString(),
      };
    } else {
      const cats = getCategoriesForSection(section);
      const validCategory =
        cats.find((c) => c.key === rawCategoryKey && c.key !== 'all') || cats[1];
      const gridSpan = ALLOWED_SPANS.has(rawGridSpan) ? rawGridSpan : 'standard';
      const title = rawTitle || 'Jai Ganesh Celebration';

      newItem = {
        id,
        url: blob.url,
        title,
        category: getCategoryTitleByKey(validCategory.key, section),
        categoryKey: validCategory.key,
        tag: rawTag || 'New Celebration',
        description:
          rawDescription ||
          'Authentic catering, traditional hospitality, and memorable celebration by Jai Ganesh Catering & Service.',
        gridSpan,
        alt: `${title} — Jai Ganesh Catering`,
        objectPosition,
        isDefault: false,
        createdAt: new Date().toISOString(),
      };
    }

    sectionState.customItems = {
      ...(sectionState.customItems || {}),
      [id]: newItem,
    };

    sectionState.order =
      placement === 'end'
        ? [...(sectionState.order || []), id]
        : [id, ...(sectionState.order || [])];

    manifest[section] = sectionState;
    const savedManifest = await writeGalleryManifest(manifest);
    const resolved = resolveSectionPhotos(section, savedManifest);

    return NextResponse.json(
      {
        ok: true,
        item: newItem,
        photos: resolved.photos,
        hiddenCount: resolved.hiddenCount,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error('Upload error:', err);
    const message =
      err?.name === 'BlobAccessError'
        ? 'Vercel Blob store must be configured as Public access to upload public gallery images.'
        : err?.message || 'Failed to upload image.';
    return NextResponse.json(
      { error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
