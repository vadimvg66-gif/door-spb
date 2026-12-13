export type FactorySlug = "bravo" | "aelita";

export type Size = {
  /** Ширина полотна, мм */
  width: number;
  /** Высота полотна, мм */
  height: number;
  /** Цена для этого размера, ₽. Базовая цена — минимальный размер */
  price: number;
};

export type OpeningType = "Распашная" | "Раздвижная" | "Складная" | "Маятниковая";

export type Product = {
  id: string;
  slug: string;
  name: string;
  factory: FactorySlug;
  collection: string;
  material: string;
  coating: string;
  colors: string[];
  sizes: Size[];
  opening: OpeningType[];
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  description: string;
  images: string[];
  inStock: boolean;
  popular?: boolean;
};

export type Factory = {
  slug: FactorySlug;
  name: string;
  tagline: string;
  site: string;
  country: string;
  about: string;
  image: string;
  logo: string;
};

export type Collection = {
  factory: FactorySlug;
  name: string;
  image: string;
  description: string;
};

export type Accessory = {
  id: string;
  name: string;
  category: "Фурнитура" | "Коробка и наличники" | "Пороги и доборы";
  price: number;
  required?: boolean;
};

export type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: "шт" | "полотно" | "комплект" | "заказ" | "проем";
};

/** Позиция корзины: дверь + выбранные комплектующие и услуги */
export type CartItem = {
  key: string;
  productId: string;
  /** Краткие данные товара для отображения без повторного поиска по каталогу */
  product: {
    name: string;
    factory: FactorySlug;
    collection: string;
    image: string;
  };
  color: string;
  size: { width: number; height: number };
  basePrice: number;
  opening: "Левое" | "Правое";
  accessories: { id: string; name: string; price: number }[];
  services: { id: string; name: string; price: number; unit: string }[];
};

export type CartTotals = {
  doors: number;
  accessories: number;
  services: number;
  delivery: number;
  total: number;
};

export type OrderStatus = "новая" | "в работе" | "доставляется" | "завершена";

export type Order = {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; address?: string; comment?: string };
  items: CartItem[];
  totals: CartTotals;
  status: OrderStatus;
};
