import type { ArtKind } from '@/lib/art';

export type Id = string;

export interface Category {
  id: Id;
  slug: string;
  name: string;
  icon: string;              // nome do ícone lucide
  art: ArtKind;
  productCount: number;      // contagem do catálogo de demonstração
  children: SubCategory[];
  featured?: boolean;
}

export interface SubCategory {
  slug: string;
  name: string;
  categorySlug: string;
}

export interface Variant {
  id: Id;
  label: string;
  palette: string;
  priceDelta?: number;
  stock: number;
}

export interface StorageOption {
  label: string;
  priceDelta: number;
}

export interface Spec {
  group: string;
  label: string;
  value: string;
}

export interface Review {
  id: Id;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  pros?: string[];
  cons?: string[];
  helpful: number;
  verified: boolean;
  media?: number;
}

export interface Product {
  id: Id;
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  categorySlug: string;
  subcategorySlug?: string;
  art: ArtKind;
  price: number;
  oldPrice?: number;
  /** Preço à vista no Pix (5% OFF) — derivado. */
  pixPrice: number;
  installments: number;
  rating: number;
  reviewCount: number;
  stock: number;
  sold: number;
  views: number;
  tags: Array<'novidade' | 'mais-vendido' | 'oferta' | 'frete-gratis' | 'exclusivo' | 'ultimas-unidades'>;
  variants: Variant[];
  storages?: StorageOption[];
  highlights: string[];
  description: string;
  specs: Spec[];
  reviews: Review[];
  questions: Array<{ q: string; a: string }>;
  /** Atributos usados pelo comparador e pela IA de compras. */
  attributes: Record<string, string | number>;
  bundleWith?: Id[];
  releasedAt: string;
  dealEndsAt?: string;
}

export interface CartLine {
  productId: Id;
  variantId?: Id;
  storage?: string;
  qty: number;
  addedAt: number;
}

export interface Address {
  id: Id;
  label: string;
  recipient: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  isDefault?: boolean;
}

export type OrderStatus = 'aguardando' | 'pago' | 'preparando' | 'enviado' | 'transporte' | 'entregue' | 'cancelado';

export interface OrderItem {
  productId: Id;
  name: string;
  art: ArtKind;
  palette?: string;
  qty: number;
  price: number;
}

export interface Order {
  id: Id;
  code: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  payment: 'pix' | 'cartao' | 'boleto' | 'carteira';
  address: string;
  tracking: Array<{ status: OrderStatus; label: string; at: string | null; note?: string }>;
  estimatedDelivery: string;
}

export interface Coupon {
  code: string;
  label: string;
  description: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number;
  minSubtotal?: number;
  expiresAt?: string;
  firstPurchaseOnly?: boolean;
}

export interface User {
  id: Id;
  name: string;
  email: string;
  phone?: string;
  cpf?: string;
  points: number;
  tier: 'Bronze' | 'Prata' | 'Ouro' | 'Diamante';
  referralCode: string;
  memberSince: string;
}

export interface ToastMessage {
  id: Id;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'brand';
  action?: { label: string; to: string };
  duration?: number;
}

export type ShippingOption = {
  id: string;
  label: string;
  eta: string;
  price: number;
  note?: string;
};
