import type {
  Accessory,
  Collection,
  Factory,
  OpeningType,
  Product,
  Service,
} from "./types";

export const OPENING_TYPES: OpeningType[] = [
  "Распашная",
  "Раздвижная",
  "Складная",
  "Маятниковая",
];

export const FACTORIES: Factory[] = [
  {
    slug: "bravo",
    name: "Браво",
    tagline: "Современные технологии, индивидуальные решения",
    site: "https://dveri.com/",
    country: "Россия, Санкт-Петербург",
    about:
      "Фабрика «Браво» — один из крупнейших производителей межкомнатных дверей в России. Эмали, шпон и экошпон, собственные коллекции и изготовление под нестандартные проёмы.",
    image: "/doors/bravo-vespera.jpg",
    logo: "/bravo-logo.svg",
  },
  {
    slug: "aelita",
    name: "Аэлита",
    tagline: "Классика и нео-классика с ручной доработкой",
    site: "https://aelita-doors.ru/",
    country: "Россия, Йошкар-Ола",
    about:
      "Фабрика «Аэлита» известна царговыми дверями, благородными оттенками и фрезеровкой. Серии «Люкс», «Империя» и «Сицилия» — это премиальный вид за разумную цену.",
    image: "/doors/aelita-luxe.jpg",
    logo: "/aelita-logo.png",
  },
];

export const COLLECTIONS: Collection[] = [
  {
    factory: "bravo",
    name: "Vespera",
    image: "/doors/bravo-vespera.jpg",
    description: "Эмаль с фрезеровкой и латунной фурнитурой",
  },
  {
    factory: "bravo",
    name: "Аврора",
    image: "/doors/bravo-avrora.jpg",
    description: "Шпон дуба со стеклами Graphite",
  },
  {
    factory: "bravo",
    name: "Бастион",
    image: "/doors/bravo-bastion.jpg",
    description: "Классическая филенка, эмаль с патиной",
  },
  {
    factory: "bravo",
    name: "Модена",
    image: "/doors/bravo-modena.jpg",
    description: "Графит и алюминий для современных интерьеров",
  },
  {
    factory: "aelita",
    name: "Сицилия",
    image: "/doors/aelita-sicilia.jpg",
    description: "Скрытый короб и дымчатое зеркало",
  },
  {
    factory: "aelita",
    name: "Империя",
    image: "/doors/aelita-empire.jpg",
    description: "Орех, царговая конструкция",
  },
  {
    factory: "aelita",
    name: "Люкс",
    image: "/doors/aelita-luxe.jpg",
    description: "Глубокий черный мат и золотая фурнитура",
  },
  {
    factory: "aelita",
    name: "Верона",
    image: "/doors/aelita-verona.jpg",
    description: "Айвори и рифленое стекло",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "bravo-vespera",
    opening: ["Распашная", "Маятниковая"],
    slug: "bravo-vespera",
    name: "Веспера",
    factory: "bravo",
    collection: "Vespera",
    material: "Эмаль",
    coating: "Эмаль матовая",
    colors: ["Белый жемчуг", "Сливки", "Серый туман"],
    sizes: [
      { width: 600, height: 2000, price: 24500 },
      { width: 700, height: 2000, price: 24500 },
      { width: 800, height: 2000, price: 26900 },
      { width: 900, height: 2100, price: 31200 },
    ],
    price: 24500,
    oldPrice: 29400,
    discountPercent: 17,
    description:
      "Гладкая эмаль с вертикальной фрезеровкой и скрытым коробом. Тонкая ручка из брашированной латуни в комплекте.",
    images: ["/doors/bravo-vespera.jpg"],
    inStock: true,
    popular: true,
  },
  {
    id: "bravo-avrora",
    opening: ["Распашная", "Маятниковая"],
    slug: "bravo-avrora",
    name: "Аврора",
    factory: "bravo",
    collection: "Аврора",
    material: "Шпон",
    coating: "Шпон натурального дуба",
    colors: ["Дуб натуральный", "Дуб дымчатый", "Орех"],
    sizes: [
      { width: 600, height: 2000, price: 28900 },
      { width: 800, height: 2000, price: 31400 },
      { width: 900, height: 2100, price: 35600 },
    ],
    price: 28900,
    discountPercent: 10,
    description:
      "Натуральный шпон дуба и два горизонтальных стекла Graphite. Подходит для гостиной и кабинета.",
    images: ["/doors/bravo-avrora.jpg"],
    inStock: true,
    popular: true,
  },
  {
    id: "bravo-bastion",
    opening: ["Распашная"],
    slug: "bravo-bastion",
    name: "Бастион",
    factory: "bravo",
    collection: "Бастион",
    material: "Эмаль",
    coating: "Эмаль с патиной",
    colors: ["Кремовый", "Белый", "Оливковый"],
    sizes: [
      { width: 600, height: 2000, price: 26400 },
      { width: 700, height: 2000, price: 26400 },
      { width: 800, height: 2000, price: 28800 },
    ],
    price: 26400,
    description:
      "Классическая четырехфиленная дверь с золотистой патиной и латунной фурнитурой. Для неоклассических интерьеров.",
    images: ["/doors/bravo-bastion.jpg"],
    inStock: true,
  },
  {
    id: "bravo-modena",
    opening: ["Распашная", "Раздвижная"],
    slug: "bravo-modena",
    name: "Модена",
    factory: "bravo",
    collection: "Модена",
    material: "Эмаль",
    coating: "Эмаль матовая с алюминием",
    colors: ["Графит", "Серый камень"],
    sizes: [
      { width: 700, height: 2000, price: 31800 },
      { width: 800, height: 2000, price: 34200 },
    ],
    price: 31800,
    oldPrice: 36500,
    discountPercent: 13,
    description:
      "Матовый графит с вертикальными вставками из анодированного алюминия и длинной ручкой-скобой.",
    images: ["/doors/bravo-modena.jpg"],
    inStock: true,
    popular: true,
  },
  {
    id: "aelita-sicilia",
    opening: ["Распашная", "Раздвижная"],
    slug: "aelita-sicilia",
    name: "Сицилия",
    factory: "aelita",
    collection: "Сицилия",
    material: "Эмаль",
    coating: "Эмаль матовая, скрытый короб",
    colors: ["Капучино", "Греж", "Белый"],
    sizes: [
      { width: 600, height: 2000, price: 27900 },
      { width: 700, height: 2000, price: 27900 },
      { width: 800, height: 2000, price: 30500 },
    ],
    price: 27900,
    discountPercent: 12,
    description:
      "Дверь-невидимка со скрытым коробом под покраску стены и узкой вставкой дымчатого зеркала.",
    images: ["/doors/aelita-sicilia.jpg"],
    inStock: true,
    popular: true,
  },
  {
    id: "aelita-imperia",
    opening: ["Распашная"],
    slug: "aelita-imperia",
    name: "Империя",
    factory: "aelita",
    collection: "Империя",
    material: "Шпон",
    coating: "Шпон ореха, царговая конструкция",
    colors: ["Орех темный", "Орех натуральный"],
    sizes: [
      { width: 600, height: 2000, price: 25400 },
      { width: 800, height: 2000, price: 27900 },
      { width: 900, height: 2100, price: 32100 },
    ],
    price: 25400,
    description:
      "Царговая дверь из шпона ореха с матовым стеклом в верхней части. Выдерживает интенсивную эксплуатацию.",
    images: ["/doors/aelita-empire.jpg"],
    inStock: true,
  },
  {
    id: "aelita-luxe",
    opening: ["Распашная", "Маятниковая"],
    slug: "aelita-luxe",
    name: "Люкс",
    factory: "aelita",
    collection: "Люкс",
    material: "Эмаль",
    coating: "Эмаль матовая черная",
    colors: ["Черный мат", "Графит"],
    sizes: [
      { width: 700, height: 2000, price: 34900 },
      { width: 800, height: 2000, price: 37600 },
    ],
    price: 34900,
    oldPrice: 41800,
    discountPercent: 16,
    description:
      "Рифленые вертикальные панели и длинная золотая ручка. Выразительный акцент для спальни и кабинета.",
    images: ["/doors/aelita-luxe.jpg"],
    inStock: true,
    popular: true,
  },
  {
    id: "aelita-verona",
    opening: ["Распашная", "Складная"],
    slug: "aelita-verona",
    name: "Верона",
    factory: "aelita",
    collection: "Верона",
    material: "Экошпон",
    coating: "Экошпон, покрытие soft-touch",
    colors: ["Айвори", "Ваниль", "Серый"],
    sizes: [
      { width: 600, height: 2000, price: 16900 },
      { width: 700, height: 2000, price: 16900 },
      { width: 800, height: 2000, price: 18400 },
    ],
    price: 16900,
    oldPrice: 19800,
    discountPercent: 15,
    description:
      "Практичный экошпон с тремя вставками рифленого стекла. Стойкое к царапинам покрытие для детской и кухни.",
    images: ["/doors/aelita-verona.jpg"],
    inStock: true,
  },
];

export const ACCESSORIES: Accessory[] = [
  {
    id: "acc-handle",
    name: "Ручка нажимная (латунь/хром/графит)",
    category: "Фурнитура",
    price: 3200,
  },
  {
    id: "acc-lock",
    name: "Замок с магнитным язычком",
    category: "Фурнитура",
    price: 4100,
  },
  {
    id: "acc-hinges",
    name: "Петли скрытой установки, 2 шт",
    category: "Фурнитура",
    price: 5600,
  },
  {
    id: "acc-frame",
    name: "Короб + наличники в цвет полотна",
    category: "Коробка и наличники",
    price: 7800,
    required: true,
  },
  {
    id: "acc-extenders",
    name: "Доборная доска (при стене 120–180 мм)",
    category: "Коробка и наличники",
    price: 2400,
  },
  {
    id: "acc-threshold",
    name: "Порожек алюминиевый",
    category: "Пороги и доборы",
    price: 1200,
  },
];

export const SERVICES: Service[] = [
  {
    id: "srv-delivery",
    name: "Доставка до квартиры",
    description: "По городу, подъем на этаж включен",
    price: 1900,
    unit: "заказ",
  },
  {
    id: "srv-install",
    name: "Установка двери под ключ",
    description: "Монтаж полотна, короба, фурнитуры, вынос мусора",
    price: 6500,
    unit: "полотно",
  },
  {
    id: "srv-openings",
    name: "Расширение / подготовка проема",
    description: "Работа с проемом под нестандартные размеры",
    price: 3800,
    unit: "проем",
  },
];

/** Возможные значения фильтров — выводятся из данных */
export const MATERIALS = [...new Set(PRODUCTS.map((p) => p.material))];
export const COATINGS = [...new Set(PRODUCTS.map((p) => p.coating))];
export const COLOR_NAMES = [...new Set(PRODUCTS.flatMap((p) => p.colors))];
export const COLLECTION_NAMES = [...new Set(PRODUCTS.map((p) => p.collection))];

export const WIDTH_STEPS = [
  ...new Set(PRODUCTS.flatMap((p) => p.sizes.map((s) => s.width))),
].sort((a, b) => a - b);

export const HEIGHT_STEPS = [
  ...new Set(PRODUCTS.flatMap((p) => p.sizes.map((s) => s.height))),
].sort((a, b) => a - b);

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getFactory(slug: string) {
  return FACTORIES.find((f) => f.slug === slug);
}

export function priceForSize(product: Product, width: number, height: number) {
  const exact = product.sizes.find(
    (s) => s.width === width && s.height === height
  );
  return exact ? exact.price : product.price;
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
}
