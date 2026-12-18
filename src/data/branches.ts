export type BranchId = 'azar' | 'corniche';
export type ProximityRadius = '150' | '250' | '500';
export type AppView = 'branches' | 'menu';

export interface BranchInfo {
  id: BranchId;
  name: string;
  shortName: string;
  address: string;
  hours: string;
  distanceMeters: number;
  distanceText: string;
  distanceShort: string;
  itemCountLabel: string;
  description: string;
  menuHeadline: string;
  menuSubtitle: string;
  previewBody: string;
  mapsUrl: string;
  lat: number;
  lng: number;
  pinCx: number;
  pinCy: number;
  categories: MenuCategory[];
}

export interface MenuCategory {
  id: string;
  label: string;
  icon: string;
}

export interface MenuItem {
  id: string;
  branchScope: 'both' | 'azar' | 'corniche';
  categoryId: string;
  name: string;
  englishName: string;
  description: string;
  price: number;
  largePrice?: number;
  image?: string;
  fallbackIcon: string;
  featured?: boolean;
  tags?: string[];
}

export const MR_BEAN_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrASm3mFuE67kyeTB0KjGwfyQ2H3rcu1KjBC6r2tqAQnz-Y1DhaXvd-jjt6OcgllS4YTulgMjFHhMEPt72bq9eNi3O-G88_VRWQmapX3I52aOs6DYuhQczFTg1-8eGNXeU9-C1v3Zu5Gwa9vzNdDr_XuXEg5V5f12JKr8dw6KoFnocinmCt1dQzxtlHwREOTmF-1aD_dCLfr2ZEtDIctI2rZvsIr_XXeURhIUukYhs0FBNrEiyHtGE5HgaVo';

export const MENU_IMAGES = {
  specialtyLatte: '/src/assets/images/specialty_latte_pour_1797611264850.jpg',
  icedCoffee: '/src/assets/images/iced_coffee_glass_1797611264966.jpg',
  berryMojito: '/src/assets/images/berry_mojito_cocktail_1797611264725.jpg',
  chocolateCrepe: '/src/assets/images/chocolate_crepe_dessert_1797611264268.jpg',
} as const;

export const BRANCHES: Record<BranchId, BranchInfo> = {
  azar: {
    id: 'azar',
    name: 'فرع شارع 8 آذار',
    shortName: '8 آذار',
    address: 'اللاذقية — شارع 8 آذار، مقابل المركز الثقافي',
    hours: '8:00 ص – 12:00 م',
    distanceMeters: 180,
    distanceText: 'على بُعد 180 م من موقعك الحالي',
    distanceShort: 'على بُعد 180 م',
    itemCountLabel: '95 صنفاً',
    description:
      'يقدّم قائمة القهوة المختصة والمشروبات الساخنة والباردة والسموزي والميلك شيك (95 صنفاً).',
    menuHeadline: 'قائمة فرع شارع 8 آذار',
    menuSubtitle:
      'قهوة مختصة محمّصة يومياً، مشروبات ساخنة وباردة، سموزي وميلك شيك.',
    previewBody: 'أنت بالقرب من فرع شارع 8 آذار — قهوتك المفضلة بانتظارك.',
    mapsUrl: 'https://maps.app.goo.gl/aRG5BXcDhmg6meyy6',
    lat: 35.5171084,
    lng: 35.7749183,
    pinCx: 235,
    pinCy: 75,
    categories: [
      { id: 'all', label: 'الكل', icon: 'apps' },
      { id: 'hot-coffee', label: 'قهوة ساخنة', icon: 'local_cafe' },
      { id: 'iced-coffee', label: 'قهوة باردة', icon: 'ac_unit' },
      { id: 'smoothies', label: 'سموزي', icon: 'blender' },
      { id: 'milkshakes', label: 'ميلك شيك', icon: 'icecream' },
    ],
  },
  corniche: {
    id: 'corniche',
    name: 'فرع الكورنيش الجنوبي',
    shortName: 'الكورنيش الجنوبي',
    address: 'اللاذقية — الكورنيش الجنوبي، إطلالة بحرية',
    hours: '9:00 ص – 1:00 ص',
    distanceMeters: 450,
    distanceText: 'على بُعد 450 م من موقعك الحالي',
    distanceShort: 'على بُعد 450 م',
    itemCountLabel: '120 صنفاً',
    description:
      'يتميّز بقائمة الكوكتيلات الطازجة والموهيتو والكريب والبانكيك والبراوني بالإضافة للقهوة (120 صنفاً).',
    menuHeadline: 'قائمة فرع الكورنيش الجنوبي',
    menuSubtitle:
      'كوكتيلات طازجة وموهيتو منعش، كريب وبانكيك وبراوني مع إطلالة بحرية.',
    previewBody:
      'أنت بالقرب من فرع الكورنيش الجنوبي — استمتع بقهوتك وكوكتيلاتنا على البحر.',
    mapsUrl: 'https://maps.app.goo.gl/L8HdJT62W3ZJDqbL9',
    lat: 35.5020721,
    lng: 35.7804396,
    pinCx: 115,
    pinCy: 148,
    categories: [
      { id: 'all', label: 'الكل', icon: 'apps' },
      { id: 'hot-coffee', label: 'قهوة ساخنة', icon: 'local_cafe' },
      { id: 'iced-coffee', label: 'قهوة باردة', icon: 'ac_unit' },
      { id: 'cocktails', label: 'كوكتيل وموهيتو', icon: 'local_bar' },
      { id: 'desserts', label: 'كريب وحلويات', icon: 'bakery_dining' },
    ],
  },
};

export const MENU_ITEMS: MenuItem[] = [
  // Hot Coffee (both branches)
  {
    id: 'spanish-latte-hot',
    branchScope: 'both',
    categoryId: 'hot-coffee',
    name: 'سبانيش لاتيه ساخن',
    englishName: 'Hot Spanish Latte',
    description: 'إسبريسو مزدوج مع حليب مبخّر ناعم ولمسة حليب مكثف محلى.',
    price: 28000,
    largePrice: 34000,
    image: MENU_IMAGES.specialtyLatte,
    fallbackIcon: 'local_cafe',
    featured: true,
    tags: ['الأكثر طلباً'],
  },
  {
    id: 'flat-white',
    branchScope: 'both',
    categoryId: 'hot-coffee',
    name: 'فلات وايت',
    englishName: 'Flat White',
    description: 'شوت مزدوج من الريستريتو تعلوه طبقة رغوة حليب مخملية رقيقة.',
    price: 24000,
    largePrice: 29000,
    fallbackIcon: 'coffee',
  },
  {
    id: 'cappuccino',
    branchScope: 'both',
    categoryId: 'hot-coffee',
    name: 'كابتشينو كلاسيك',
    englishName: 'Classic Cappuccino',
    description: 'توازن مثالي بين الإسبريسو الغني والحليب الساخن والرغوة الكثيفة.',
    price: 23000,
    largePrice: 28000,
    fallbackIcon: 'local_cafe',
  },
  {
    id: 'v60-pour-over',
    branchScope: 'azar',
    categoryId: 'hot-coffee',
    name: 'قهوة مقطرة V60',
    englishName: 'V60 Pour Over',
    description: 'محاصيل مختصة محضّرة يدوياً بإيحاءات الفواكه والشوكولا الداكنة.',
    price: 32000,
    fallbackIcon: 'coffee_maker',
    tags: ['محصول مختص'],
  },
  {
    id: 'hot-chocolate',
    branchScope: 'both',
    categoryId: 'hot-coffee',
    name: 'شوكولا ساخنة بلجيكية',
    englishName: 'Belgian Hot Chocolate',
    description: 'شوكولا داكنة ذائبة مع حليب طازج ورشة كاكاو فاخرة.',
    price: 27000,
    largePrice: 33000,
    fallbackIcon: 'emoji_food_beverage',
  },

  // Iced Coffee (both branches)
  {
    id: 'iced-spanish-latte',
    branchScope: 'both',
    categoryId: 'iced-coffee',
    name: 'آيس سبانيش لاتيه',
    englishName: 'Iced Spanish Latte',
    description: 'طبقات باردة من الحليب المكثف والحليب الطازج والإسبريسو على مكعبات الثلج.',
    price: 30000,
    largePrice: 37000,
    image: MENU_IMAGES.icedCoffee,
    fallbackIcon: 'ac_unit',
    featured: true,
    tags: ['الأكثر طلباً'],
  },
  {
    id: 'iced-caramel-macchiato',
    branchScope: 'both',
    categoryId: 'iced-coffee',
    name: 'آيس كراميل ماكياتو',
    englishName: 'Iced Caramel Macchiato',
    description: 'إسبريسو بارد مع فانيلا ناعمة وصوص كراميل مملّح.',
    price: 31000,
    largePrice: 38000,
    fallbackIcon: 'local_drink',
  },
  {
    id: 'cold-brew',
    branchScope: 'azar',
    categoryId: 'iced-coffee',
    name: 'كولد برو 16 ساعة',
    englishName: 'Cold Brew',
    description: 'قهوة باردة منقوعة ببطء لمدة 16 ساعة بقوام ناعم وحموضة متوازنة.',
    price: 29000,
    largePrice: 35000,
    fallbackIcon: 'water_drop',
  },

  // Smoothies (8 Azar)
  {
    id: 'mango-passion-smoothie',
    branchScope: 'azar',
    categoryId: 'smoothies',
    name: 'سموزي مانجو وباشن فروت',
    englishName: 'Mango Passion Smoothie',
    description: 'مزيج استوائي منعش من المانجو الطبيعي مع فاكهة الباشن فروت والثلج.',
    price: 28000,
    largePrice: 35000,
    fallbackIcon: 'blender',
  },
  {
    id: 'mixed-berry-smoothie',
    branchScope: 'azar',
    categoryId: 'smoothies',
    name: 'سموزي التوت المشكل',
    englishName: 'Mixed Berry Smoothie',
    description: 'توت أزرق وفراولة وتوت أحمر مخفوقة طازجة دون إضافات صناعية.',
    price: 29000,
    largePrice: 36000,
    fallbackIcon: 'blender',
    tags: ['طبيعي 100%'],
  },

  // Milkshakes (8 Azar)
  {
    id: 'lotus-milkshake',
    branchScope: 'azar',
    categoryId: 'milkshakes',
    name: 'ميلك شيك لوتس بيسكوف',
    englishName: 'Lotus Biscoff Milkshake',
    description: 'آيس كريم فانيلا كريمي ممزوج بزبدة اللوتس وبسكويت مقرمش.',
    price: 34000,
    largePrice: 42000,
    fallbackIcon: 'icecream',
  },
  {
    id: 'pistachio-milkshake',
    branchScope: 'azar',
    categoryId: 'milkshakes',
    name: 'ميلك شيك فستق حلبي',
    englishName: 'Pistachio Milkshake',
    description: 'كريمة الفستق الحلبي الأصلي مع حليب بارد وقطع فستق محمّص.',
    price: 38000,
    largePrice: 46000,
    fallbackIcon: 'icecream',
    tags: ['مميز'],
  },

  // Cocktails & Mojitos (Corniche)
  {
    id: 'classic-mint-mojito',
    branchScope: 'corniche',
    categoryId: 'cocktails',
    name: 'موهيتو نعناع وليمون',
    englishName: 'Classic Mint Mojito',
    description: 'نعناع طازج وشرائح ليمون أخضر مع ثلج مجروش وصودا منعشة.',
    price: 26000,
    largePrice: 32000,
    image: MENU_IMAGES.berryMojito,
    fallbackIcon: 'local_bar',
    featured: true,
    tags: ['إطلالة بحرية'],
  },
  {
    id: 'berry-mojito',
    branchScope: 'corniche',
    categoryId: 'cocktails',
    name: 'موهيتو التوت البري',
    englishName: 'Wild Berry Mojito',
    description: 'توت أحمر وأزرق مع نعناع طازج وعصير ليمون وصودا باردة.',
    price: 29000,
    largePrice: 35000,
    fallbackIcon: 'local_bar',
    tags: ['الأكثر طلباً'],
  },
  {
    id: 'blue-ocean-cocktail',
    branchScope: 'corniche',
    categoryId: 'cocktails',
    name: 'كوكتيل بلو أوشن',
    englishName: 'Blue Ocean Cocktail',
    description: 'كوكتيل صيفي منعش بنكهة الأناناس والحمضيات مستوحى من بحر اللاذقية.',
    price: 31000,
    largePrice: 38000,
    fallbackIcon: 'liquor',
  },

  // Desserts (Corniche)
  {
    id: 'belgian-choco-crepe',
    branchScope: 'corniche',
    categoryId: 'desserts',
    name: 'كريب شوكولا وبندق',
    englishName: 'Belgian Chocolate Crepe',
    description: 'كريب فرنسي طازج محضّر فور الطلب مع شوكولا بلجيكية وبندق محمّص وفراولة.',
    price: 42000,
    image: MENU_IMAGES.chocolateCrepe,
    fallbackIcon: 'bakery_dining',
    featured: true,
    tags: ['طازج يومياً'],
  },
  {
    id: 'fluffy-pancakes',
    branchScope: 'corniche',
    categoryId: 'desserts',
    name: 'بانكيك Mr.Bean الخاص',
    englishName: 'Mr.Bean Fluffy Pancakes',
    description: 'ثلاث طبقات بانكيك هشة مع صوص شوكولا، كراميل، وموز طازج.',
    price: 45000,
    fallbackIcon: 'cake',
  },
  {
    id: 'fudge-brownie',
    branchScope: 'corniche',
    categoryId: 'desserts',
    name: 'براوني فادج دافئ',
    englishName: 'Warm Fudge Brownie',
    description: 'قطعة براوني غنية بالشوكولا الداكنة تُقدّم دافئة مع كرة آيس كريم فانيلا.',
    price: 36000,
    fallbackIcon: 'cookie',
  },
];

export function formatPriceSYP(price: number): string {
  return `${price.toLocaleString('en-US')} ل.س`;
}

/**
 * Computes great-circle distance between two GPS coordinates in meters using the Haversine formula.
 */
export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistanceArabic(meters: number): {
  short: string;
  full: string;
} {
  if (meters < 1000) {
    return {
      short: `على بُعد ${meters} م`,
      full: `على بُعد ${meters} م من موقعك الحالي`,
    };
  }
  const km = (meters / 1000).toFixed(1);
  return {
    short: `على بُعد ${km} كم`,
    full: `على بُعد ${km} كم من موقعك الحالي`,
  };
}
