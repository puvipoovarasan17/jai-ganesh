import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  GALLERY_SECTIONS,
  getCategoriesForSection,
  getCategoryTitleByKey,
  getDefaultsForSection,
  MENU_DISH_CATEGORIES,
  resolveSectionPhotos,
} from '../../../lib/galleryDefaults';
import {
  isAuthConfigured,
  isOwnerRequestAuthenticated,
  isStorageConfigured,
} from '../../../lib/galleryAuth';
import {
  deleteBlobImageIfOwned,
  ensureOrderInitialized,
  isValidSection,
  readGalleryManifest,
  writeGalleryManifest,
} from '../../../lib/galleryStore';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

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

function normalizeDishType(rawType) {
  return rawType === 'Non-Veg' ? 'Non-Veg' : 'Veg';
}

export async function GET() {
  const manifest = await readGalleryManifest();
  const sections = {};
  const hiddenCounts = {};

  for (const section of Object.values(GALLERY_SECTIONS)) {
    const resolved = resolveSectionPhotos(section, manifest);
    sections[section] = resolved.photos;
    hiddenCounts[section] = resolved.hiddenCount;
  }

  return NextResponse.json(
    {
      storageConfigured: isStorageConfigured(),
      authConfigured: isAuthConfigured(),
      sections,
      hiddenCounts,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function PATCH(request) {
  const authenticated = await isOwnerRequestAuthenticated(request);
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Owner login required to edit items.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!isStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          'Cloud storage is not connected yet. Create a Public Blob Store in your Vercel Dashboard (Storage tab) to enable live saving.',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { section, action, id, direction, updates, item, placement } = body || {};
  if (!isValidSection(section)) {
    return NextResponse.json(
      { error: 'Invalid target section.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const manifest = await readGalleryManifest();
  const sectionState = ensureOrderInitialized(section, manifest);
  const key = id !== undefined && id !== null ? String(id) : '';

  if (action === 'create') {
    if (section !== GALLERY_SECTIONS.MENU_DISHES) {
      return NextResponse.json(
        { error: 'Direct creation without image is only supported for menu dishes.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const name = String(item?.name || '').trim().slice(0, 120);
    if (!name) {
      return NextResponse.json(
        { error: 'Dish name is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const category = VALID_DISH_CATEGORIES.has(item?.category) ? item.category : 'Main Course';
    const dishId = `dish-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const newDish = {
      id: dishId,
      name,
      description: String(item?.description || '').trim().slice(0, 280),
      category,
      type: normalizeDishType(item?.type),
      price: String(item?.price || '').trim().slice(0, 40),
      image: '',
      isDefault: false,
      createdAt: new Date().toISOString(),
    };

    sectionState.customItems = {
      ...(sectionState.customItems || {}),
      [dishId]: newDish,
    };
    sectionState.order =
      placement === 'end'
        ? [...(sectionState.order || []), dishId]
        : [dishId, ...(sectionState.order || [])];
  } else if (action === 'update') {
    if (!key) {
      return NextResponse.json(
        { error: 'Item ID is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const sanitizedUpdates = {};

    if (section === GALLERY_SECTIONS.MENU_DISHES) {
      if (typeof updates?.name === 'string') {
        const cleanName = updates.name.trim().slice(0, 120);
        if (cleanName) sanitizedUpdates.name = cleanName;
      }
      if (typeof updates?.description === 'string') {
        sanitizedUpdates.description = updates.description.trim().slice(0, 280);
      }
      if (typeof updates?.category === 'string' && VALID_DISH_CATEGORIES.has(updates.category)) {
        sanitizedUpdates.category = updates.category;
      }
      if (typeof updates?.type === 'string') {
        sanitizedUpdates.type = normalizeDishType(updates.type);
      }
      if (typeof updates?.price === 'string') {
        sanitizedUpdates.price = updates.price.trim().slice(0, 40);
      }
      if (updates?.clearImage === true) {
        const currentResolved = resolveSectionPhotos(section, manifest).photos.find(
          (p) => String(p.id) === key
        );
        if (currentResolved?.image) {
          await deleteBlobImageIfOwned(currentResolved.image);
        }
        sanitizedUpdates.image = '';
      }
    } else {
      if (typeof updates?.title === 'string') {
        const cleanTitle = updates.title.trim().slice(0, 120);
        if (section === GALLERY_SECTIONS.EXPERIENCE) {
          sanitizedUpdates.altText = cleanTitle
            ? `${cleanTitle} — Jai Ganesh Catering`
            : 'Jai Ganesh Event — Jai Ganesh Catering';
        } else {
          sanitizedUpdates.title =
            cleanTitle ||
            (section === GALLERY_SECTIONS.MENU_CARDS ? 'Menu Card' : 'Celebration Moment');
          sanitizedUpdates.alt = `${sanitizedUpdates.title} — Jai Ganesh Catering`;
        }
      }

      if (typeof updates?.altText === 'string' && section === GALLERY_SECTIONS.EXPERIENCE) {
        sanitizedUpdates.altText = updates.altText.trim().slice(0, 160);
      }

      if (
        typeof updates?.description === 'string' &&
        (section === GALLERY_SECTIONS.CELEBRATIONS || section === GALLERY_SECTIONS.MENU_CARDS)
      ) {
        sanitizedUpdates.description = updates.description.trim().slice(0, 280);
      }

      if (
        typeof updates?.tag === 'string' &&
        (section === GALLERY_SECTIONS.CELEBRATIONS || section === GALLERY_SECTIONS.MENU_CARDS)
      ) {
        sanitizedUpdates.tag =
          updates.tag.trim().slice(0, 40) ||
          (section === GALLERY_SECTIONS.MENU_CARDS ? 'Menu Card' : 'Celebration');
      }

      if (
        typeof updates?.categoryKey === 'string' &&
        (section === GALLERY_SECTIONS.CELEBRATIONS || section === GALLERY_SECTIONS.MENU_CARDS)
      ) {
        const cats = getCategoriesForSection(section);
        const validCat = cats.find((c) => c.key === updates.categoryKey && c.key !== 'all');
        if (validCat) {
          sanitizedUpdates.categoryKey = validCat.key;
          sanitizedUpdates.category = getCategoryTitleByKey(validCat.key, section);
        }
      }

      if (
        typeof updates?.gridSpan === 'string' &&
        section === GALLERY_SECTIONS.CELEBRATIONS &&
        ALLOWED_SPANS.has(updates.gridSpan)
      ) {
        sanitizedUpdates.gridSpan = updates.gridSpan;
      }

      if (
        typeof updates?.objectPosition === 'string' &&
        ALLOWED_POSITIONS.has(updates.objectPosition)
      ) {
        sanitizedUpdates.objectPosition = updates.objectPosition;
      }
    }

    sectionState.editsById = {
      ...(sectionState.editsById || {}),
      [key]: {
        ...(sectionState.editsById?.[key] || {}),
        ...sanitizedUpdates,
      },
    };

    if (sectionState.customItems?.[key]) {
      sectionState.customItems[key] = {
        ...sectionState.customItems[key],
        ...sanitizedUpdates,
      };
    }
  } else if (action === 'move') {
    if (!key) {
      return NextResponse.json(
        { error: 'Item ID is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const order = [...sectionState.order];
    const idx = order.indexOf(key);
    if (idx !== -1) {
      if (direction === 'prev' && idx > 0) {
        [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
      } else if (direction === 'next' && idx < order.length - 1) {
        [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]];
      } else if (direction === 'first' && idx > 0) {
        order.splice(idx, 1);
        order.unshift(key);
      }
      sectionState.order = order;
    }
  } else if (action === 'delete') {
    if (!key) {
      return NextResponse.json(
        { error: 'Item ID is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const currentResolved = resolveSectionPhotos(section, manifest).photos.find(
      (p) => String(p.id) === key
    );
    if (currentResolved?.image && currentResolved.image !== currentResolved.url) {
      await deleteBlobImageIfOwned(currentResolved.image);
    }

    const customItem = sectionState.customItems?.[key];
    if (customItem) {
      await deleteBlobImageIfOwned(customItem.url || customItem.image);
      delete sectionState.customItems[key];
    } else {
      const hidden = new Set((sectionState.hiddenIds || []).map(String));
      hidden.add(key);
      sectionState.hiddenIds = Array.from(hidden);
    }

    sectionState.order = (sectionState.order || []).filter((itemId) => String(itemId) !== key);
    if (sectionState.editsById?.[key]) {
      delete sectionState.editsById[key];
    }
  } else if (action === 'restoreDefaults') {
    sectionState.hiddenIds = [];
    const existingOrder = new Set((sectionState.order || []).map(String));
    const defaults = getDefaultsForSection(section);
    const missingDefaults = defaults
      .map((item) => String(item.id))
      .filter((defId) => !existingOrder.has(defId));
    sectionState.order = [...(sectionState.order || []), ...missingDefaults];
  } else {
    return NextResponse.json(
      { error: 'Unsupported action.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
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
