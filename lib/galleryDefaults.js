export const GALLERY_SECTIONS = {
  EXPERIENCE: 'experience',
  CELEBRATIONS: 'celebrations',
  MENU_CARDS: 'menu_cards',
  MENU_DISHES: 'menu_dishes',
};

export const CELEBRATION_CATEGORIES = [
  { key: 'all', label: 'All Celebrations', categoryTitle: 'All' },
  { key: 'weddings', label: 'Weddings & Stage', categoryTitle: 'Weddings' },
  { key: 'vip', label: 'VIP & Dignitaries', categoryTitle: 'VIP Guests' },
  { key: 'buffet', label: 'Buffet & Hospitality', categoryTitle: 'Buffet & Hospitality' },
  { key: 'awards', label: 'Awards & Honors', categoryTitle: 'Awards & Honors' },
  { key: 'decor', label: 'Tradition & Decor', categoryTitle: 'Tradition & Decor' },
];

export const MENU_CARD_CATEGORIES = [
  { key: 'all', label: 'All Menu Cards', categoryTitle: 'All' },
  { key: 'breakfast', label: 'Morning Tiffin', categoryTitle: 'Morning Tiffin' },
  { key: 'lunch', label: 'Lunch Feast', categoryTitle: 'Lunch Feast' },
  { key: 'dinner', label: 'Dinner & Evening', categoryTitle: 'Dinner & Evening' },
  { key: 'sweets', label: 'Sweets Varieties', categoryTitle: 'Sweets Varieties' },
  { key: 'special', label: 'Seemantham & Special', categoryTitle: 'Seemantham & Special' },
];

export const MENU_DISH_CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Starters',
  'Main Course',
  'Rice',
  'Sweets',
  'Snacks',
  'Beverages',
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

export const DEFAULT_MENU_CARDS = [
  {
    id: 'mc-01',
    url: '/images/menu-cards/menu-card-01.jpg',
    title: 'Dinner & Evening Grand Feast (Menu 01)',
    category: 'Dinner & Evening',
    categoryKey: 'dinner',
    tag: 'Menu ID: 01',
    description: 'Evening welcome juice, coffee & snacks followed by 35-item grand dinner feast (இரவு உணவு & மாலை).',
    alt: 'Jai Ganesh Catering Food Menu ID 01 — Dinner and Evening Feast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-02',
    url: '/images/menu-cards/menu-card-02.jpg',
    title: 'Dinner & Evening Classic Feast (Menu 02)',
    category: 'Dinner & Evening',
    categoryKey: 'dinner',
    tag: 'Menu ID: 02',
    description: 'Evening snacks paired with traditional 28-item dinner menu including Paneer Butter Masala & Veg Biryani.',
    alt: 'Jai Ganesh Catering Food Menu ID 02 — Dinner and Evening Classic Feast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-03',
    url: '/images/menu-cards/menu-card-03.jpg',
    title: 'Dinner & Evening Royal Feast (Menu 03)',
    category: 'Dinner & Evening',
    categoryKey: 'dinner',
    tag: 'Menu ID: 03',
    description: 'Special evening reception dinner featuring Badam Katli, Paneer Tikka, Phulka, and traditional rice varieties.',
    alt: 'Jai Ganesh Catering Food Menu ID 03 — Dinner and Evening Royal Feast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-04',
    url: '/images/menu-cards/menu-card-04.jpg',
    title: 'Morning Tiffin Grand Breakfast (Menu 04)',
    category: 'Morning Tiffin',
    categoryKey: 'breakfast',
    tag: 'Menu ID: 04',
    description: '21-item wedding morning tiffin with Kasi Halwa, Elaneer Idli, Ghee Pongal, Appam, Paniyaram & Live Coffee.',
    alt: 'Jai Ganesh Catering Food Menu ID 04 — Morning Tiffin Grand Breakfast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-05',
    url: '/images/menu-cards/menu-card-05.jpg',
    title: 'Morning Tiffin Classic Breakfast (Menu 05)',
    category: 'Morning Tiffin',
    categoryKey: 'breakfast',
    tag: 'Menu ID: 05',
    description: '15-item traditional breakfast spread with Carrot Halwa, Medu Vada, Pongal, Idli, Poori, Idiyappam & Coffee.',
    alt: 'Jai Ganesh Catering Food Menu ID 05 — Morning Tiffin Classic Breakfast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-06',
    url: '/images/menu-cards/menu-card-06.jpg',
    title: 'Grand Banana Leaf Lunch Feast (Menu 06)',
    category: 'Lunch Feast',
    categoryKey: 'lunch',
    tag: 'Menu ID: 06',
    description: '26-item auspicious kalyana virundhu lunch with Makkan Peda, Paal Payasam, Special Vada, Ghee Rice & Banana Leaf.',
    alt: 'Jai Ganesh Catering Food Menu ID 06 — Grand Banana Leaf Lunch Feast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-07',
    url: '/images/menu-cards/menu-card-07.jpg',
    title: 'Traditional Banana Leaf Lunch (Menu 07)',
    category: 'Lunch Feast',
    categoryKey: 'lunch',
    tag: 'Menu ID: 07',
    description: '18-item classic South Indian wedding lunch with Makkan Peda, Masal Vada, Sambar, Vathakuzhambu, Rasam & Ice Cream.',
    alt: 'Jai Ganesh Catering Food Menu ID 07 — Traditional Banana Leaf Lunch',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-08',
    url: '/images/menu-cards/menu-card-08.jpg',
    title: 'Seemantham Special Variety Rice Feast (Menu 08)',
    category: 'Seemantham & Special',
    categoryKey: 'special',
    tag: 'Menu ID: 08',
    description: '20-item auspicious Seemantham lunch menu featuring 7 traditional variety rices, Mushroom Biryani & Gulab Jamun.',
    alt: 'Jai Ganesh Catering Food Menu ID 08 — Seemantham Feast',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-09',
    url: '/images/menu-cards/menu-card-09.jpg',
    title: 'Special Sweets Collection Part 1 (Menu 09)',
    category: 'Sweets Varieties',
    categoryKey: 'sweets',
    tag: 'Menu ID: 09',
    description: '26 signature sweets including Mini Jangiri, Tirupati Laddu, Ghee Mysore Pak, Kaju Katli, Badam Halwa & Makkan Peda.',
    alt: 'Jai Ganesh Catering Food Menu ID 09 — Sweets Varieties Part 1',
    objectPosition: 'center center',
    isDefault: true,
  },
  {
    id: 'mc-10',
    url: '/images/menu-cards/menu-card-10.jpg',
    title: 'Special Sweets Collection Part 2 (Menu 10)',
    category: 'Sweets Varieties',
    categoryKey: 'sweets',
    tag: 'Menu ID: 10',
    description: 'Items 27–51 gourmet sweets including Rasmalai, Malai Roll, Kunafa Nuts, Pista Barfi, Malpua & Mango Rasmalai.',
    alt: 'Jai Ganesh Catering Food Menu ID 10 — Sweets Varieties Part 2',
    objectPosition: 'center center',
    isDefault: true,
  },
];

export const DEFAULT_MENU_DISHES = [
  { id: '1', name: 'Traditional Ghee Pongal', description: 'Served with sambar, coconut chutney, and medu vada.', category: 'Breakfast', type: 'Veg', price: '', image: '/images/menu/traditional-ghee-pongal.jpg', isDefault: true },
  { id: '1b', name: 'Crispy Masala Dosa', description: 'Golden roasted dosa stuffed with potato masala.', category: 'Breakfast', type: 'Veg', price: '', image: '/images/menu/crispy-masala-dosa.jpg', isDefault: true },
  { id: '2', name: 'South Indian Kalyana Virundhu', description: 'Authentic full meals on banana leaf with 3 poriyals, sambar, rasam.', category: 'Lunch', type: 'Veg', price: '', image: '/images/menu/south-indian-kalyana-virundhu.jpg', isDefault: true },
  { id: '3', name: 'Malabar Parotta & Kurma', description: 'Flaky layered bread served with spicy vegetable kurma.', category: 'Dinner', type: 'Veg', price: '', image: '/images/menu/malabar-parotta-kurma.jpg', isDefault: true },
  { id: '4', name: 'Crispy Chicken 65', description: 'Spicy, deep-fried chicken bites marinated in traditional spices.', category: 'Starters', type: 'Non-Veg', price: '', image: '/images/menu/crispy-chicken-65.jpg', isDefault: true },
  { id: '4b', name: 'Gobi Manchurian', description: 'Cauliflower florets tossed in sweet and tangy Chinese sauce.', category: 'Starters', type: 'Veg', price: '', image: '/images/menu/gobi-manchurian.jpg', isDefault: true },
  { id: '5', name: 'Mutton Biryani (Seeraga Samba)', description: 'Authentic Dindigul style mutton biryani served with raita & brinjal.', category: 'Main Course', type: 'Non-Veg', price: '', image: '/images/menu/mutton-biryani-seeraga-samba.jpg', isDefault: true },
  { id: '6', name: 'Paneer Butter Masala', description: 'Rich and creamy curry made with fresh cottage cheese.', category: 'Main Course', type: 'Veg', price: '', image: '/images/menu/paneer-butter-masala.jpg', isDefault: true },
  { id: '7', name: 'Tangy Lemon Rice', description: 'Tempered rice infused with fresh lemon juice and roasted peanuts.', category: 'Rice', type: 'Veg', price: '', image: '/images/menu/tangy-lemon-rice.jpg', isDefault: true },
  { id: '7b', name: 'Creamy Curd Rice', description: 'Soothing yogurt rice tempered with mustard seeds and curry leaves.', category: 'Rice', type: 'Veg', price: '', image: '/images/menu/creamy-curd-rice.jpg', isDefault: true },
  { id: '8', name: 'Elaneer Payasam', description: 'Tender coconut kheer served chilled.', category: 'Sweets', type: 'Veg', price: '', image: '/images/menu/elaneer-payasam.jpg', isDefault: true },
  { id: '8b', name: 'Hot Gulab Jamun', description: 'Soft milk solids soaked in cardamom flavored sugar syrup.', category: 'Sweets', type: 'Veg', price: '', image: '/images/menu/hot-gulab-jamun.jpg', isDefault: true },
  { id: '9', name: 'Onion Samosa', description: 'Crispy pastry triangles stuffed with spiced onions.', category: 'Snacks', type: 'Veg', price: '', image: '/images/menu/onion-samosa.jpg', isDefault: true },
  { id: '10', name: 'Kumbakonam Degree Coffee', description: 'Authentic South Indian filter coffee brewed to perfection.', category: 'Beverages', type: 'Veg', price: '', image: '/images/menu/kumbakonam-degree-coffee.jpg', isDefault: true },
  { id: '11', name: 'Chilled Rose Milk', description: 'Refreshing milk flavored with rose syrup and sabja seeds.', category: 'Beverages', type: 'Veg', price: '', image: '/images/menu/chilled-rose-milk.jpg', isDefault: true },
];

const DEFAULTS_BY_SECTION = {
  [GALLERY_SECTIONS.EXPERIENCE]: DEFAULT_EXPERIENCE_PHOTOS,
  [GALLERY_SECTIONS.CELEBRATIONS]: DEFAULT_CELEBRATION_PHOTOS,
  [GALLERY_SECTIONS.MENU_CARDS]: DEFAULT_MENU_CARDS,
  [GALLERY_SECTIONS.MENU_DISHES]: DEFAULT_MENU_DISHES,
};

export function getDefaultsForSection(section) {
  return DEFAULTS_BY_SECTION[section] || [];
}

export function getCategoriesForSection(section) {
  if (section === GALLERY_SECTIONS.MENU_CARDS) {
    return MENU_CARD_CATEGORIES;
  }
  return CELEBRATION_CATEGORIES;
}

export function getCategoryTitleByKey(categoryKey, section = GALLERY_SECTIONS.CELEBRATIONS) {
  const list = getCategoriesForSection(section);
  const match = list.find((cat) => cat.key === categoryKey);
  if (match) return match.categoryTitle;
  return section === GALLERY_SECTIONS.MENU_CARDS ? 'Menu Card' : 'Celebrations';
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
  const manifest = {
    version: 1,
    updatedAt: null,
  };
  for (const section of Object.values(GALLERY_SECTIONS)) {
    manifest[section] = createEmptySectionState();
  }
  return manifest;
}

/**
 * Merges static default items with custom uploaded items, edits, ordering,
 * and hidden default IDs from the manifest.
 */
export function resolveSectionPhotos(section, manifest) {
  const defaults = getDefaultsForSection(section);
  const sectionState = manifest?.[section] || createEmptySectionState();
  const hiddenSet = new Set((sectionState.hiddenIds || []).map(String));
  const editsById = sectionState.editsById || {};
  const customItems = sectionState.customItems || {};

  const itemsById = new Map();

  for (const item of defaults) {
    const key = String(item.id);
    if (hiddenSet.has(key)) continue;
    itemsById.set(key, {
      ...item,
      ...(editsById[key] || {}),
      id: item.id,
      isDefault: true,
    });
  }

  for (const [key, item] of Object.entries(customItems)) {
    if (!item || hiddenSet.has(String(key))) continue;
    itemsById.set(String(key), {
      ...item,
      ...(editsById[String(key)] || {}),
      id: item.id ?? key,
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
