export const GALLERY_SECTIONS = {
  EXPERIENCE: 'experience',
  CELEBRATIONS: 'celebrations',
};

export const CELEBRATION_CATEGORIES = [
  { key: 'all', label: 'All Celebrations', categoryTitle: 'All' },
  { key: 'weddings', label: 'Weddings & Stage', categoryTitle: 'Weddings' },
  { key: 'vip', label: 'VIP & Dignitaries', categoryTitle: 'VIP Guests' },
  { key: 'buffet', label: 'Buffet & Hospitality', categoryTitle: 'Buffet & Hospitality' },
  { key: 'awards', label: 'Awards & Honors', categoryTitle: 'Awards & Honors' },
  { key: 'decor', label: 'Tradition & Decor', categoryTitle: 'Tradition & Decor' },
];

export const DEFAULT_EXPERIENCE_PHOTOS = [
  {
    id: 'exp-1',
    url: '/images/celebrations/celebration-13.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0019.jpg',
    altText: 'Night Outdoor Shamiana Catering Service — Jai Ganesh Catering',
    objectPosition: 'center 20%',
    isDefault: true,
  },
  {
    id: 'exp-2',
    url: '/images/celebrations/celebration-09.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0020.jpg',
    altText: 'With Political Leader Seeman — Jai Ganesh Catering',
    objectPosition: 'center 15%',
    isDefault: true,
  },
  {
    id: 'exp-3',
    url: '/images/celebrations/celebration-16.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0024.jpg',
    altText: 'Modern Banquet Hall Guest Hospitality — Jai Ganesh Catering',
    objectPosition: 'center 25%',
    isDefault: true,
  },
  {
    id: 'exp-4',
    url: '/images/celebrations/celebration-17.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0021.jpg',
    altText: 'Festive Mandapam Service Moments — Jai Ganesh Catering',
    objectPosition: 'center 15%',
    isDefault: true,
  },
  {
    id: 'exp-5',
    url: '/images/celebrations/celebration-15.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0019.jpg',
    altText: 'Warm Client Smile & Lasting Relations — Jai Ganesh Catering',
    objectPosition: 'center 20%',
    isDefault: true,
  },
];

export const DEFAULT_CELEBRATION_PHOTOS = [
  {
    id: 9,
    url: '/images/celebrations/celebration-09.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0020.jpg',
    title: 'With Political Leader Seeman',
    category: 'VIP Guests',
    categoryKey: 'vip',
    tag: 'Dignitary Visit',
    description: 'Welcoming esteemed Tamil political leader Seeman at a high-profile banquet celebration.',
    gridSpan: 'tall',
    alt: 'Jai Ganesh Catering founder M. Balaji with political leader Seeman',
    isDefault: true,
  },
  {
    id: 13,
    url: '/images/celebrations/celebration-13.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0019.jpg',
    title: 'Night Outdoor Shamiana Catering Service',
    category: 'Buffet & Hospitality',
    categoryKey: 'buffet',
    tag: 'Outdoor Service',
    description: 'Flawless night outdoor catering operation with shamiana canopies and live food stations.',
    gridSpan: 'tall',
    alt: 'Night outdoor catering setup with shamiana tents and food counters',
    isDefault: true,
  },
  {
    id: 17,
    url: '/images/celebrations/celebration-17.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0021.jpg',
    title: 'Festive Mandapam Service Moments',
    category: 'Weddings',
    categoryKey: 'weddings',
    tag: 'Festive Mandapam',
    description: 'Celebrating timeless wedding moments against traditional yellow and red draped backdrops.',
    gridSpan: 'tall',
    alt: 'Traditional wedding mandapam catering service',
    isDefault: true,
  },
  {
    id: 16,
    url: '/images/celebrations/celebration-16.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0024.jpg',
    title: 'Modern Banquet Hall Guest Hospitality',
    category: 'Buffet & Hospitality',
    categoryKey: 'buffet',
    tag: 'Hall Hospitality',
    description: 'Personal greeting and guest care in premier AC banquet dining hall in Chennai.',
    gridSpan: 'standard',
    alt: 'Banquet hall guest hospitality by Jai Ganesh service team',
    isDefault: true,
  },
  {
    id: 15,
    url: '/images/celebrations/celebration-15.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0019.jpg',
    title: 'Warm Client Smile & Lasting Relations',
    category: 'Buffet & Hospitality',
    categoryKey: 'buffet',
    tag: 'Client Delight',
    description: 'Genuine warmth and client appreciation following our delicious vegetarian feast.',
    gridSpan: 'standard',
    alt: 'Joyful moment with satisfied client at catered event',
    isDefault: true,
  },
  {
    id: 1,
    url: '/images/celebrations/celebration-01.jpg',
    fallbackUrl: '/images/experience/exp1.jpg',
    title: 'Grand Wedding Stage Celebration',
    category: 'Weddings',
    categoryKey: 'weddings',
    tag: 'Grand Stage',
    description: 'Auspicious wedding ceremony with bride, groom, and family on the decorated floral stage.',
    gridSpan: 'featured',
    alt: 'Grand wedding stage group celebration catered by Jai Ganesh Catering and Service',
    isDefault: true,
  },
  {
    id: 2,
    url: '/images/celebrations/celebration-02.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0027.jpg',
    title: 'Happy Marriage Life — Hariharan & Meenakshi',
    category: 'Weddings',
    categoryKey: 'weddings',
    tag: 'Wedding Album',
    description: 'Heartfelt wedding memories and couple portrait catered with devotion and authentic taste.',
    gridSpan: 'tall',
    alt: 'Happy Marriage Life celebration album - Jai Ganesh Catering',
    isDefault: true,
  },
  {
    id: 3,
    url: '/images/celebrations/celebration-03.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0023.jpg',
    title: 'Auspicious Navadhanyam & Ganesha Welcome',
    category: 'Tradition & Decor',
    categoryKey: 'decor',
    tag: 'Auspicious Welcome',
    description: 'Sacred Navadhanyam pots with Lord Ganesha idol and traditional couple welcome setting.',
    gridSpan: 'standard',
    alt: 'Traditional Navadhanyam welcome pots and Lord Ganesha idol',
    isDefault: true,
  },
  {
    id: 4,
    url: '/images/celebrations/celebration-04.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0021.jpg',
    title: 'Royal Illuminated Buffet Counter Setup',
    category: 'Buffet & Hospitality',
    categoryKey: 'buffet',
    tag: 'Royal Buffet',
    description: 'Gleaming golden buffet warmers with decorative green LED illumination and luxury urns.',
    gridSpan: 'wide',
    alt: 'Royal illuminated banquet buffet counters by Jai Ganesh Catering',
    isDefault: true,
  },
  {
    id: 5,
    url: '/images/celebrations/celebration-05.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0018.jpg',
    title: 'Fresh Rose & Jasmine Floral Welcome Tray',
    category: 'Tradition & Decor',
    categoryKey: 'decor',
    tag: 'Floral Welcome',
    description: 'Fragrant South Indian jasmine and rose petal welcome tray featuring Jai Ganesh Catering cards.',
    gridSpan: 'standard',
    alt: 'Auspicious jasmine and rose petal welcome tray with Jai Ganesh Catering cards',
    isDefault: true,
  },
  {
    id: 6,
    url: '/images/celebrations/celebration-06.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0022.jpg',
    title: 'Evening Outdoor Lawn Celebration',
    category: 'Celebrations',
    categoryKey: 'weddings',
    tag: 'Lawn Celebration',
    description: 'Grand evening lawn celebration under glittering fairy lights with gracious event hosts.',
    gridSpan: 'wide',
    alt: 'Evening outdoor lawn celebration with event hosts and Jai Ganesh team',
    isDefault: true,
  },
  {
    id: 7,
    url: '/images/celebrations/celebration-07.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0025.jpg',
    title: 'Tamil Nadu Catering Association Honors',
    category: 'Awards & Honors',
    categoryKey: 'awards',
    tag: 'Association Honor',
    description: 'Distinguished presence on stage during the Tamil Nadu Catering Owners Association festival.',
    gridSpan: 'wide',
    alt: 'Tamil Nadu Catering Owners Association festival stage honor',
    isDefault: true,
  },
  {
    id: 8,
    url: '/images/celebrations/celebration-08.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0026.jpg',
    title: 'Excellence & Volunteer Award Presentation',
    category: 'Awards & Honors',
    categoryKey: 'awards',
    tag: 'Excellence Award',
    description: 'Founder M. Balaji receiving prestigious award plaque and ceremonial red silk shawl on stage.',
    gridSpan: 'tall',
    alt: 'Award and recognition presentation to Jai Ganesh Catering founder M. Balaji',
    isDefault: true,
  },
  {
    id: 10,
    url: '/images/celebrations/celebration-10.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0016.jpg',
    title: 'With Former Minister D. Jayakumar',
    category: 'VIP Guests',
    categoryKey: 'vip',
    tag: 'Dignitary Visit',
    description: 'Warm reception with former Tamil Nadu minister D. Jayakumar at a grand wedding ceremony.',
    gridSpan: 'tall',
    alt: 'M. Balaji with former Tamil Nadu minister D. Jayakumar',
    isDefault: true,
  },
  {
    id: 11,
    url: '/images/celebrations/celebration-11.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0018.jpg',
    title: 'With Renowned Director Pa. Ranjith',
    category: 'VIP Guests',
    categoryKey: 'vip',
    tag: 'Special Guest',
    description: 'Memorable moment with acclaimed film director Pa. Ranjith during an event catering assignment.',
    gridSpan: 'tall',
    alt: 'Jai Ganesh Catering team with film director Pa. Ranjith',
    isDefault: true,
  },
  {
    id: 12,
    url: '/images/celebrations/celebration-12.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0022.jpg',
    title: 'Banquet Hospitality with Respected Dignitary',
    category: 'VIP Guests',
    categoryKey: 'vip',
    tag: 'Banquet Service',
    description: 'Professional hospitality service in uniform alongside respected VIP guest in golden silk.',
    gridSpan: 'tall',
    alt: 'Distinguished VIP guest at luxury banquet catered by Jai Ganesh',
    isDefault: true,
  },
  {
    id: 14,
    url: '/images/celebrations/celebration-14.jpg',
    fallbackUrl: '/images/celebrations/IMG-20261002-WA0017.jpg',
    title: 'Traditional Wedding Mandapam Hospitality',
    category: 'Weddings',
    categoryKey: 'weddings',
    tag: 'Mandapam Reception',
    description: 'Delivering warm, personalized hospitality to wedding guests and family elders in silk attire.',
    gridSpan: 'tall',
    alt: 'Wedding reception hospitality by Jai Ganesh Catering',
    isDefault: true,
  },
  {
    id: 18,
    url: '/images/celebrations/celebration-18.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0020.jpg',
    title: 'Event Consultation & Menu Planning',
    category: 'Buffet & Hospitality',
    categoryKey: 'buffet',
    tag: 'Menu Planning',
    description: 'In-depth consultation tailoring customized wedding menus to match family traditions.',
    gridSpan: 'standard',
    alt: 'Catering event planning and consultation with client',
    isDefault: true,
  },
  {
    id: 19,
    url: '/images/celebrations/celebration-19.jpg',
    fallbackUrl: '/images/celebrations/IMG-20260904-WA0023.jpg',
    title: 'Dedicated Hospitality Team Ready to Serve',
    category: 'Buffet & Hospitality',
    categoryKey: 'buffet',
    tag: 'Service Team',
    description: 'Our disciplined, punctual, and courteous service team ready for duty at every celebration.',
    gridSpan: 'standard',
    alt: 'Dedicated Jai Ganesh Catering and Service team members',
    isDefault: true,
  },
];

export function getDefaultsForSection(section) {
  return section === GALLERY_SECTIONS.EXPERIENCE
    ? DEFAULT_EXPERIENCE_PHOTOS
    : DEFAULT_CELEBRATION_PHOTOS;
}

export function getCategoryTitleByKey(categoryKey) {
  const match = CELEBRATION_CATEGORIES.find((cat) => cat.key === categoryKey);
  return match?.categoryTitle || 'Celebrations';
}

export function createEmptySectionState() {
  return {
    order: [],
    hiddenIds: [],
    customItems: {},
    editsById: {},
  };
}

export function createEmptyManifest() {
  return {
    version: 1,
    updatedAt: null,
    [GALLERY_SECTIONS.EXPERIENCE]: createEmptySectionState(),
    [GALLERY_SECTIONS.CELEBRATIONS]: createEmptySectionState(),
  };
}

/**
 * Merges static default photos with custom uploaded photos, edits, ordering,
 * and hidden default IDs from the manifest.
 */
export function resolveSectionPhotos(section, manifest) {
  const defaults = getDefaultsForSection(section);
  const sectionState = manifest?.[section] || createEmptySectionState();
  const hiddenSet = new Set((sectionState.hiddenIds || []).map(String));
  const editsById = sectionState.editsById || {};
  const customItems = sectionState.customItems || {};

  const itemsById = new Map();

  for (const photo of defaults) {
    const key = String(photo.id);
    if (hiddenSet.has(key)) continue;
    itemsById.set(key, {
      ...photo,
      ...(editsById[key] || {}),
      id: photo.id,
      isDefault: true,
    });
  }

  for (const [key, photo] of Object.entries(customItems)) {
    if (!photo || hiddenSet.has(String(key))) continue;
    itemsById.set(String(key), {
      ...photo,
      ...(editsById[String(key)] || {}),
      id: photo.id ?? key,
      isDefault: false,
    });
  }

  const ordered = [];
  const seen = new Set();

  for (const rawId of sectionState.order || []) {
    const key = String(rawId);
    if (seen.has(key)) continue;
    const item = itemsById.get(key);
    if (item) {
      ordered.push(item);
      seen.add(key);
    }
  }

  // Append any unreferenced custom items first, then remaining defaults
  for (const [key, item] of itemsById.entries()) {
    if (!seen.has(key) && !item.isDefault) {
      ordered.push(item);
      seen.add(key);
    }
  }

  for (const [key, item] of itemsById.entries()) {
    if (!seen.has(key)) {
      ordered.push(item);
      seen.add(key);
    }
  }

  return {
    photos: ordered,
    hiddenCount: hiddenSet.size,
  };
}
