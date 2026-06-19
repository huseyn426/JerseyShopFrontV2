import { ProductDetailsDto, ProductListDto, ProductSize } from "@/types/api.generated";

export const MOCK_DETAILS: Record<string, ProductDetailsDto> = {
  "mock-id-1": {
    id: "mock-id-1",
    name: "Qarabağ FK Home Jersey 2025/2026",
    slug: "qarabag-fk-home-jersey",
    sku: "QAR-HM-25",
    description: "Официальная домашняя игровая футболка Карабах ФК сезона 2025/2026. Выполнена из дышащего износостойкого полиэстера с применением влагоотводящих технологий, обеспечивающих оптимальный температурный баланс во время интенсивных нагрузок. Детализирована золотой чемпионской вышивкой и логотипом клуба на груди.",
    teamName: "Qarabağ FK",
    league: "Azerbaijan Premier League",
    season: "2025/2026",
    brand: "Adidas",
    basePrice: 89.99,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-1-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-1-s", size: ProductSize.S, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: 79.99, isActive: true },
      { id: "var-1-m", size: ProductSize.M, color: "Default", stockQuantity: 20, reservedQuantity: 0, availableQuantity: 20, priceOverride: 79.99, isActive: true },
      { id: "var-1-l", size: ProductSize.L, color: "Default", stockQuantity: 15, reservedQuantity: 0, availableQuantity: 15, priceOverride: 79.99, isActive: true },
      { id: "var-1-xl", size: ProductSize.XL, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: 79.99, isActive: true },
    ]
  },
  "mock-id-2": {
    id: "mock-id-2",
    name: "Real Madrid Home Jersey 2025/2026",
    slug: "real-madrid-home-jersey",
    sku: "RMD-HM-25",
    description: "Домашняя джерси легендарного королевского клуба Реал Мадрид на сезон 2025/2026. Классический белоснежный дизайн, вдохновленный традициями Мадрида. Вентиляционные вставки, облегающий премиальный силуэт и текстурная ткань с фирменными тремя полосками Adidas.",
    teamName: "Real Madrid",
    league: "La Liga",
    season: "2025/2026",
    brand: "Adidas",
    basePrice: 120.00,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-2-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-2-s", size: ProductSize.S, color: "Default", stockQuantity: 15, reservedQuantity: 0, availableQuantity: 15, priceOverride: null, isActive: true },
      { id: "var-2-m", size: ProductSize.M, color: "Default", stockQuantity: 18, reservedQuantity: 0, availableQuantity: 18, priceOverride: null, isActive: true },
      { id: "var-2-l", size: ProductSize.L, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: null, isActive: true },
      { id: "var-2-xl", size: ProductSize.XL, color: "Default", stockQuantity: 5, reservedQuantity: 0, availableQuantity: 5, priceOverride: null, isActive: true },
    ]
  },
  "mock-id-3": {
    id: "mock-id-3",
    name: "Azerbaijan National Team Home Jersey",
    slug: "azerbaijan-national-jersey",
    sku: "AZE-HM-25",
    description: "Официальная игровая футболка национальной сборной Азербайджана по футболу. Национальный герб на груди, выполненный методом термотрансфера высокой точности, дышащие микросетчатые вставки на спине для максимального охлаждения во время игры.",
    teamName: "Azerbaijan",
    league: "UEFA Nations League",
    season: "2025/2026",
    brand: "Nike",
    basePrice: 84.99,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-3-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-3-s", size: ProductSize.S, color: "Default", stockQuantity: 10, reservedQuantity: 0, availableQuantity: 10, priceOverride: null, isActive: true },
      { id: "var-3-m", size: ProductSize.M, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: null, isActive: true },
      { id: "var-3-l", size: ProductSize.L, color: "Default", stockQuantity: 10, reservedQuantity: 0, availableQuantity: 10, priceOverride: null, isActive: true },
      { id: "var-3-xl", size: ProductSize.XL, color: "Default", stockQuantity: 4, reservedQuantity: 0, availableQuantity: 4, priceOverride: null, isActive: true },
    ]
  },
  "mock-id-4": {
    id: "mock-id-4",
    name: "Barcelona FC Away Jersey 2025/2026",
    slug: "barcelona-away-jersey",
    sku: "FCB-AW-25",
    description: "Гостевая футболка Барселоны сезона 2025/2026. Эксклюзивная расцветка с градиентными неоновыми вставками. Изготовлена из переработанных материалов по технологии Nike Dri-FIT ADV для сохранения сухости и прохлады.",
    teamName: "Barcelona",
    league: "La Liga",
    season: "2025/2026",
    brand: "Nike",
    basePrice: 110.00,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-4-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-4-s", size: ProductSize.S, color: "Default", stockQuantity: 12, reservedQuantity: 0, availableQuantity: 12, priceOverride: 99.00, isActive: true },
      { id: "var-4-m", size: ProductSize.M, color: "Default", stockQuantity: 12, reservedQuantity: 0, availableQuantity: 12, priceOverride: 99.00, isActive: true },
      { id: "var-4-l", size: ProductSize.L, color: "Default", stockQuantity: 8, reservedQuantity: 0, availableQuantity: 8, priceOverride: 99.00, isActive: true },
      { id: "var-4-xl", size: ProductSize.XL, color: "Default", stockQuantity: 2, reservedQuantity: 0, availableQuantity: 2, priceOverride: 99.00, isActive: true },
    ]
  },
  "mock-id-5": {
    id: "mock-id-5",
    name: "AC Milan Third Jersey",
    slug: "ac-milan-third-jersey",
    sku: "ACM-TH-25",
    description: "Третий комплект игровой экипировки футбольного клуба Милан. Яркий дизайн и сочетание цветов, вдохновленные модной столицей Италии. Технология Puma dryCELL выводит влагу наружу во время тренировок.",
    teamName: "Milan",
    league: "Serie A",
    season: "2025/2026",
    brand: "Puma",
    basePrice: 95.00,
    isActive: true,
    isFeatured: false,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-5-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-5-s", size: ProductSize.S, color: "Default", stockQuantity: 8, reservedQuantity: 0, availableQuantity: 8, priceOverride: null, isActive: true },
      { id: "var-5-m", size: ProductSize.M, color: "Default", stockQuantity: 10, reservedQuantity: 0, availableQuantity: 10, priceOverride: null, isActive: true },
      { id: "var-5-l", size: ProductSize.L, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: null, isActive: true },
      { id: "var-5-xl", size: ProductSize.XL, color: "Default", stockQuantity: 1, reservedQuantity: 0, availableQuantity: 1, priceOverride: null, isActive: true },
    ]
  },
  "mock-id-6": {
    id: "mock-id-6",
    name: "Arsenal FC Home Jersey",
    slug: "arsenal-home-jersey",
    sku: "ARS-HM-25",
    description: "Домашняя футболка Арсенала лондонского сезона 2025/2026. Фирменное красно-белое сочетание цветов, вышитый пушечный герб на груди. Инновационный влагоотводящий трикотаж Adidas HEAT.RDY обеспечивает комфорт.",
    teamName: "Arsenal",
    league: "Premier League",
    season: "2025/2026",
    brand: "Adidas",
    basePrice: 115.00,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-6-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-6-s", size: ProductSize.S, color: "Default", stockQuantity: 14, reservedQuantity: 0, availableQuantity: 14, priceOverride: null, isActive: true },
      { id: "var-6-m", size: ProductSize.M, color: "Default", stockQuantity: 8, reservedQuantity: 0, availableQuantity: 8, priceOverride: null, isActive: true },
      { id: "var-6-l", size: ProductSize.L, color: "Default", stockQuantity: 5, reservedQuantity: 0, availableQuantity: 5, priceOverride: null, isActive: true },
      { id: "var-6-xl", size: ProductSize.XL, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: null, isActive: true },
    ]
  },
  "mock-id-7": {
    id: "mock-id-7",
    name: "Liverpool FC Home Jersey 2025/2026",
    slug: "liverpool-home-jersey",
    sku: "LIV-HM-25",
    description: "Домашняя футболка Ливерпуля сезона 2025/2026. Классический красный цвет с золотыми элементами бренда Nike и логотипом Standard Chartered на груди. Дышащий трикотаж Dri-FIT.",
    teamName: "Liverpool",
    league: "Premier League",
    season: "2025/2026",
    brand: "Nike",
    basePrice: 115.00,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-7-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-7-s", size: ProductSize.S, color: "Default", stockQuantity: 10, reservedQuantity: 0, availableQuantity: 10, priceOverride: null, isActive: true },
      { id: "var-7-m", size: ProductSize.M, color: "Default", stockQuantity: 15, reservedQuantity: 0, availableQuantity: 15, priceOverride: null, isActive: true },
      { id: "var-7-l", size: ProductSize.L, color: "Default", stockQuantity: 8, reservedQuantity: 0, availableQuantity: 8, priceOverride: null, isActive: true },
      { id: "var-7-xl", size: ProductSize.XL, color: "Default", stockQuantity: 6, reservedQuantity: 0, availableQuantity: 6, priceOverride: null, isActive: true },
    ]
  },
  "mock-id-8": {
    id: "mock-id-8",
    name: "Manchester City Home Jersey",
    slug: "mancity-home-jersey",
    sku: "MCI-HM-25",
    description: "Домашняя футболка Манчестер Сити сезона 2025/2026. Традиционный небесно-голубой цвет, вдохновленный дизайном Puma. Современные материалы с технологией dryCELL для оптимального влагоотвода.",
    teamName: "Manchester City",
    league: "Premier League",
    season: "2025/2026",
    brand: "Puma",
    basePrice: 115.00,
    isActive: true,
    isFeatured: true,
    category: {
      id: "cat-id-1",
      name: "Джерси",
      slug: "jerseys",
      description: "Футбольные джерси",
      imageUrl: null,
      isActive: true
    },
    images: [
      { id: "img-8-1", imageUrl: "/images/jersey-placeholder.png", isMain: true, displayOrder: 1 }
    ],
    variants: [
      { id: "var-8-s", size: ProductSize.S, color: "Default", stockQuantity: 5, reservedQuantity: 0, availableQuantity: 5, priceOverride: null, isActive: true },
      { id: "var-8-m", size: ProductSize.M, color: "Default", stockQuantity: 12, reservedQuantity: 0, availableQuantity: 12, priceOverride: null, isActive: true },
      { id: "var-8-l", size: ProductSize.L, color: "Default", stockQuantity: 0, reservedQuantity: 0, availableQuantity: 0, priceOverride: null, isActive: true },
      { id: "var-8-xl", size: ProductSize.XL, color: "Default", stockQuantity: 4, reservedQuantity: 0, availableQuantity: 4, priceOverride: null, isActive: true },
    ]
  }
};

export const MOCK_PRODUCTS: ProductListDto[] = Object.values(MOCK_DETAILS).map((product) => {
  const variants = product.variants || [];
  const overrides = variants.map(v => v.priceOverride).filter((p): p is number => p !== null);
  const lowestOverride = overrides.length > 0 ? Math.min(...overrides) : null;
  const lowestVariantPrice = lowestOverride !== null && lowestOverride < product.basePrice ? lowestOverride : null;
  const hasDiscount = lowestVariantPrice !== null;
  const mainImage = product.images?.find(img => img.isMain)?.imageUrl || product.images?.[0]?.imageUrl || null;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    teamName: product.teamName,
    league: product.league,
    season: product.season,
    brand: product.brand,
    basePrice: product.basePrice,
    lowestVariantPrice,
    mainImageUrl: mainImage,
    categoryName: product.category?.name || "Джерси",
    categoryId: product.category?.id || "cat-id-1",
    isFeatured: product.isFeatured,
    hasDiscount,
  };
});
