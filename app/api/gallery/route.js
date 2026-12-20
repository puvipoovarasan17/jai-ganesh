import { NextResponse } from 'next/server';
import {
  CELEBRATION_CATEGORIES,
  GALLERY_SECTIONS,
  getCategoryTitleByKey,
  getDefaultsForSection,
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

export async function GET() {
  const manifest = await readGalleryManifest();
  const experience = resolveSectionPhotos(GALLERY_SECTIONS.EXPERIENCE, manifest);
  const celebrations = resolveSectionPhotos(GALLERY_SECTIONS.CELEBRATIONS, manifest);

  return NextResponse.json(
    {
      storageConfigured: isStorageConfigured(),
      authConfigured: isAuthConfigured(),
      sections: {
        experience: experience.photos,
        celebrations: celebrations.photos,
      },
      hiddenCounts: {
        experience: experience.hiddenCount,
        celebrations: celebrations.hiddenCount,
      },
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function PATCH(request) {
  const authenticated = await isOwnerRequestAuthenticated(request);
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Owner login required to edit gallery photos.' },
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

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { section, action, id, direction, updates } = body || {};
  if (!isValidSection(section)) {
    return NextResponse.json(
      { error: 'Invalid gallery section.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const manifest = await readGalleryManifest();
  const sectionState = ensureOrderInitialized(section, manifest);
  const key = id !== undefined && id !== null ? String(id) : '';

  if (action === 'update') {
    if (!key) {
      return NextResponse.json(
        { error: 'Photo ID is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const sanitizedUpdates = {};
    if (typeof updates?.title === 'string') {
      const cleanTitle = updates.title.trim().slice(0, 120);
      if (section === GALLERY_SECTIONS.EXPERIENCE) {
        sanitizedUpdates.altText = cleanTitle
          ? `${cleanTitle} — Jai Ganesh Catering`
          : 'Jai Ganesh Event — Jai Ganesh Catering';
      } else {
        sanitizedUpdates.title = cleanTitle || 'Celebration Moment';
        sanitizedUpdates.alt = `${sanitizedUpdates.title} — Jai Ganesh Catering`;
      }
    }

    if (typeof updates?.altText === 'string' && section === GALLERY_SECTIONS.EXPERIENCE) {
      sanitizedUpdates.altText = updates.altText.trim().slice(0, 160);
    }

    if (typeof updates?.description === 'string' && section === GALLERY_SECTIONS.CELEBRATIONS) {
      sanitizedUpdates.description = updates.description.trim().slice(0, 280);
    }

    if (typeof updates?.tag === 'string' && section === GALLERY_SECTIONS.CELEBRATIONS) {
      sanitizedUpdates.tag = updates.tag.trim().slice(0, 40) || 'Celebration';
    }

    if (typeof updates?.categoryKey === 'string' && section === GALLERY_SECTIONS.CELEBRATIONS) {
      const validCat = CELEBRATION_CATEGORIES.find(
        (c) => c.key === updates.categoryKey && c.key !== 'all'
      );
      if (validCat) {
        sanitizedUpdates.categoryKey = validCat.key;
        sanitizedUpdates.category = getCategoryTitleByKey(validCat.key);
      }
    }

    if (typeof updates?.gridSpan === 'string' && ALLOWED_SPANS.has(updates.gridSpan)) {
      sanitizedUpdates.gridSpan = updates.gridSpan;
    }

    if (typeof updates?.objectPosition === 'string' && ALLOWED_POSITIONS.has(updates.objectPosition)) {
      sanitizedUpdates.objectPosition = updates.objectPosition;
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
        { error: 'Photo ID is required.' },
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
        { error: 'Photo ID is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const customItem = sectionState.customItems?.[key];
    if (customItem) {
      await deleteBlobImageIfOwned(customItem.url);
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
