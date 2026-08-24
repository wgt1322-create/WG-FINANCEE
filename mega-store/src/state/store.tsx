import {
  createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState,
  type ReactNode,
} from 'react';
import type { Address, CartLine, Coupon, Order, Product, ToastMessage, User } from '@/types';
import { productById, products } from '@/data/products';
import { coupons as allCoupons } from '@/data/site';
import { demoAddresses, demoOrders, demoUser, trackingFor } from '@/data/account';
import { readLS, writeLS } from '@/lib/storage';
import { uid } from '@/lib/utils';
import { MAX_IMAGES_PER_PRODUCT } from '@/lib/imageUpload';
import { track } from '@/services/analytics';
import { SITE } from '@/data/site';

/* ══════════════════════════════════════════════════════════════════════
   Estado persistido
   ══════════════════════════════════════════════════════════════════════ */
interface PersistedState {
  cart: CartLine[];
  wishlist: string[];
  compare: string[];
  recent: string[];
  recentSearches: string[];
  couponCode: string | null;
  user: User | null;
  addresses: Address[];
  orders: Order[];
  priceAlerts: Array<{ productId: string; target: number }>;
  stockAlerts: string[];
  seenIntro: boolean;
  visits: number;
  /** Fotos reais enviadas pelo admin (data URLs), por produto — primeira = capa. Ver src/lib/imageUpload.ts. */
  productImages: Record<string, string[]>;
}

const initialState: PersistedState = {
  cart: [], wishlist: [], compare: [], recent: [], recentSearches: [],
  couponCode: null, user: null, addresses: [], orders: [],
  priceAlerts: [], stockAlerts: [], seenIntro: false, visits: 0,
  productImages: {},
};

type Action =
  | { t: 'hydrate'; state: PersistedState }
  | { t: 'cart/add'; productId: string; variantId?: string; storage?: string; qty: number }
  | { t: 'cart/qty'; productId: string; variantId?: string; qty: number }
  | { t: 'cart/remove'; productId: string; variantId?: string }
  | { t: 'cart/clear' }
  | { t: 'coupon/set'; code: string | null }
  | { t: 'wishlist/toggle'; productId: string }
  | { t: 'compare/toggle'; productId: string }
  | { t: 'compare/clear' }
  | { t: 'recent/push'; productId: string }
  | { t: 'search/push'; query: string }
  | { t: 'user/login'; user: User }
  | { t: 'user/logout' }
  | { t: 'user/update'; patch: Partial<User> }
  | { t: 'address/save'; address: Address }
  | { t: 'address/remove'; id: string }
  | { t: 'order/create'; order: Order }
  | { t: 'order/cancel'; id: string }
  | { t: 'alert/price'; productId: string; target: number }
  | { t: 'alert/price-remove'; productId: string }
  | { t: 'alert/stock'; productId: string }
  | { t: 'intro/seen' }
  | { t: 'visit' }
  | { t: 'images/set'; productId: string; images: string[] }
  | { t: 'images/remove'; productId: string; index: number }
  | { t: 'images/cover'; productId: string; index: number }
  | { t: 'images/move'; productId: string; from: number; to: number }
  | { t: 'images/reset'; productId: string };

const sameLine = (a: CartLine, productId: string, variantId?: string) =>
  a.productId === productId && (a.variantId ?? '') === (variantId ?? '');

function reducer(state: PersistedState, action: Action): PersistedState {
  switch (action.t) {
    case 'hydrate':
      return action.state;

    case 'cart/add': {
      const existing = state.cart.find((l) => sameLine(l, action.productId, action.variantId));
      const cart = existing
        ? state.cart.map((l) => (sameLine(l, action.productId, action.variantId) ? { ...l, qty: Math.min(l.qty + action.qty, 20) } : l))
        : [...state.cart, { productId: action.productId, variantId: action.variantId, storage: action.storage, qty: action.qty, addedAt: Date.now() }];
      return { ...state, cart };
    }
    case 'cart/qty': {
      if (action.qty <= 0) return { ...state, cart: state.cart.filter((l) => !sameLine(l, action.productId, action.variantId)) };
      return { ...state, cart: state.cart.map((l) => (sameLine(l, action.productId, action.variantId) ? { ...l, qty: Math.min(action.qty, 20) } : l)) };
    }
    case 'cart/remove':
      return { ...state, cart: state.cart.filter((l) => !sameLine(l, action.productId, action.variantId)) };
    case 'cart/clear':
      return { ...state, cart: [], couponCode: null };

    case 'coupon/set':
      return { ...state, couponCode: action.code };

    case 'wishlist/toggle':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.productId)
          ? state.wishlist.filter((id) => id !== action.productId)
          : [action.productId, ...state.wishlist],
      };

    case 'compare/toggle': {
      if (state.compare.includes(action.productId)) return { ...state, compare: state.compare.filter((id) => id !== action.productId) };
      if (state.compare.length >= 4) return state;
      return { ...state, compare: [...state.compare, action.productId] };
    }
    case 'compare/clear':
      return { ...state, compare: [] };

    case 'recent/push':
      return { ...state, recent: [action.productId, ...state.recent.filter((id) => id !== action.productId)].slice(0, 20) };

    case 'search/push': {
      const q = action.query.trim();
      if (!q) return state;
      return { ...state, recentSearches: [q, ...state.recentSearches.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, 8) };
    }

    case 'user/login':
      return {
        ...state,
        user: action.user,
        addresses: state.addresses.length ? state.addresses : demoAddresses,
        orders: state.orders.length ? state.orders : demoOrders,
      };
    case 'user/logout':
      return { ...state, user: null };
    case 'user/update':
      return { ...state, user: state.user ? { ...state.user, ...action.patch } : state.user };

    case 'address/save': {
      const exists = state.addresses.some((a) => a.id === action.address.id);
      const addresses = exists
        ? state.addresses.map((a) => (a.id === action.address.id ? action.address : a))
        : [...state.addresses, action.address];
      return { ...state, addresses: addresses.map((a) => ({ ...a, isDefault: a.id === action.address.id ? action.address.isDefault : a.isDefault && !action.address.isDefault })) };
    }
    case 'address/remove':
      return { ...state, addresses: state.addresses.filter((a) => a.id !== action.id) };

    case 'order/create':
      return {
        ...state,
        orders: [action.order, ...state.orders],
        cart: [],
        couponCode: null,
        user: state.user ? { ...state.user, points: state.user.points + Math.floor(action.order.total) } : state.user,
      };
    case 'order/cancel':
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.id ? { ...o, status: 'cancelado' as const, tracking: trackingFor('cancelado', o.createdAt) } : o,
        ),
      };

    case 'alert/price':
      return {
        ...state,
        priceAlerts: [...state.priceAlerts.filter((a) => a.productId !== action.productId), { productId: action.productId, target: action.target }],
      };
    case 'alert/price-remove':
      return { ...state, priceAlerts: state.priceAlerts.filter((a) => a.productId !== action.productId) };
    case 'alert/stock':
      return { ...state, stockAlerts: state.stockAlerts.includes(action.productId) ? state.stockAlerts : [...state.stockAlerts, action.productId] };

    case 'intro/seen':
      return { ...state, seenIntro: true };
    case 'visit':
      return { ...state, visits: state.visits + 1 };

    case 'images/set':
      return { ...state, productImages: { ...state.productImages, [action.productId]: action.images.slice(0, MAX_IMAGES_PER_PRODUCT) } };
    case 'images/remove': {
      const list = (state.productImages[action.productId] ?? []).filter((_, i) => i !== action.index);
      const productImages = { ...state.productImages };
      if (list.length) productImages[action.productId] = list;
      else delete productImages[action.productId];
      return { ...state, productImages };
    }
    case 'images/cover': {
      const list = state.productImages[action.productId] ?? [];
      if (action.index <= 0 || action.index >= list.length) return state;
      const reordered = [list[action.index], ...list.filter((_, i) => i !== action.index)];
      return { ...state, productImages: { ...state.productImages, [action.productId]: reordered } };
    }
    case 'images/move': {
      const list = [...(state.productImages[action.productId] ?? [])];
      if (action.from < 0 || action.from >= list.length || action.to < 0 || action.to >= list.length) return state;
      const [moved] = list.splice(action.from, 1);
      list.splice(action.to, 0, moved);
      return { ...state, productImages: { ...state.productImages, [action.productId]: list } };
    }
    case 'images/reset': {
      const productImages = { ...state.productImages };
      delete productImages[action.productId];
      return { ...state, productImages };
    }

    default:
      return state;
  }
}

/* ══════════════════════════════════════════════════════════════════════
   UI (não persistido)
   ══════════════════════════════════════════════════════════════════════ */
export interface UiState {
  cartOpen: boolean;
  searchOpen: boolean;
  chatOpen: boolean;
  aiOpen: boolean;
  menuOpen: boolean;
  imageSearchOpen: boolean;
  quickView: Product | null;
}

interface StoreValue {
  state: PersistedState;
  dispatch: React.Dispatch<Action>;
  ui: UiState;
  setUi: (patch: Partial<UiState>) => void;
  toasts: ToastMessage[];
  toast: (t: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  /** Referência do ícone do carrinho — usada pela animação "voar para o carrinho". */
  cartIconRef: React.RefObject<HTMLElement | null>;
}

const StoreContext = createContext<StoreValue | null>(null);

const STORAGE_KEY = 'state:v1';

/**
 * Lê o estado salvo de forma síncrona, no próprio initializer do useReducer.
 * Isso garante que a primeira renderização já nasce com o estado correto —
 * sem essa lazy init, um efeito de "hidratação" rodando depois da primeira
 * renderização cria uma janela em que o efeito de persistência (que roda no
 * mesmo commit) grava o estado inicial vazio por cima do localStorage,
 * apagando o carrinho salvo antes da hidratação real chegar. Isso piora sob
 * o StrictMode do React em desenvolvimento, que invoca os efeitos duas
 * vezes: a segunda leitura já encontra o localStorage esvaziado pela
 * primeira, perdendo os dados definitivamente.
 */
function loadInitialState(): PersistedState {
  const saved = readLS<PersistedState | null>(STORAGE_KEY, null);
  return saved ? { ...initialState, ...saved } : initialState;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);
  const [ui, setUiState] = useState<UiState>({
    cartOpen: false, searchOpen: false, chatOpen: false, aiOpen: false,
    menuOpen: false, imageSearchOpen: false, quickView: null,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const cartIconRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    dispatch({ t: 'visit' });
  }, []);

  useEffect(() => {
    writeLS(STORAGE_KEY, state);
  }, [state]);

  const setUi = useCallback((patch: Partial<UiState>) => setUiState((prev) => ({ ...prev, ...patch })), []);

  const dismissToast = useCallback((id: string) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const toast = useCallback((t: Omit<ToastMessage, 'id'>) => {
    const item = { ...t, id: uid() };
    setToasts((prev) => [...prev.slice(-3), item]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== item.id)), t.duration ?? 3800);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({ state, dispatch, ui, setUi, toasts, toast, dismissToast, cartIconRef }),
    [state, ui, setUi, toasts, toast, dismissToast],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore precisa estar dentro de <StoreProvider>');
  return ctx;
}

/* ══════════════════════════════════════════════════════════════════════
   Seletores de alto nível
   ══════════════════════════════════════════════════════════════════════ */
export interface CartItem {
  line: CartLine;
  product: Product;
  unitPrice: number;
  total: number;
}

export interface CartTotals {
  items: CartItem[];
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: Coupon | null;
  missingForFreeShipping: number;
  freeShippingProgress: number;
  pixTotal: number;
}

export function useCart(): CartTotals & {
  add: (product: Product, opts?: { qty?: number; variantId?: string; storage?: string; silent?: boolean }) => void;
  setQty: (productId: string, qty: number, variantId?: string) => void;
  remove: (productId: string, variantId?: string) => void;
  clear: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
} {
  const { state, dispatch, toast } = useStore();

  const items = useMemo<CartItem[]>(() => {
    return state.cart.flatMap((line) => {
      const product = productById.get(line.productId);
      if (!product) return [];
      const storageDelta = product.storages?.find((s) => s.label === line.storage)?.priceDelta ?? 0;
      const variantDelta = product.variants.find((v) => v.id === line.variantId)?.priceDelta ?? 0;
      const unitPrice = product.price + storageDelta + variantDelta;
      return [{ line, product, unitPrice, total: unitPrice * line.qty }];
    });
  }, [state.cart]);

  const subtotal = items.reduce((acc, i) => acc + i.total, 0);
  const coupon = allCoupons.find((c) => c.code === state.couponCode) ?? null;

  let discount = 0;
  let shippingWaived = false;
  if (coupon && (!coupon.minSubtotal || subtotal >= coupon.minSubtotal)) {
    if (coupon.type === 'percent') discount = (subtotal * coupon.value) / 100;
    else if (coupon.type === 'fixed') discount = Math.min(coupon.value, subtotal);
    else shippingWaived = true;
  }
  discount = Math.round(discount * 100) / 100;

  const afterDiscount = subtotal - discount;
  const shipping = items.length === 0 || shippingWaived || afterDiscount >= SITE.freeShippingFrom ? 0 : 19.9;
  const total = Math.round((afterDiscount + shipping) * 100) / 100;
  const missingForFreeShipping = Math.max(0, Math.round((SITE.freeShippingFrom - afterDiscount) * 100) / 100);

  const add: ReturnType<typeof useCart>['add'] = useCallback(
    (product, opts = {}) => {
      const qty = opts.qty ?? 1;
      dispatch({ t: 'cart/add', productId: product.id, variantId: opts.variantId, storage: opts.storage, qty });
      track({ type: 'add_to_cart', productId: product.id, qty, value: product.price * qty });
      if (!opts.silent) {
        toast({
          variant: 'success',
          title: 'Produto adicionado ao carrinho ✓',
          description: product.shortName,
          action: { label: 'Ver carrinho', to: '/carrinho' },
        });
      }
    },
    [dispatch, toast],
  );

  const applyCoupon = useCallback(
    (code: string) => {
      const found = allCoupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
      if (!found) return { ok: false, message: 'Cupom inválido ou expirado.' };
      if (found.minSubtotal && subtotal < found.minSubtotal) {
        return { ok: false, message: `Este cupom vale para compras acima de R$ ${found.minSubtotal.toLocaleString('pt-BR')}.` };
      }
      dispatch({ t: 'coupon/set', code: found.code });
      return { ok: true, message: `Cupom ${found.code} aplicado: ${found.description}.` };
    },
    [dispatch, subtotal],
  );

  return {
    items,
    count: items.reduce((acc, i) => acc + i.line.qty, 0),
    subtotal,
    discount,
    shipping,
    total,
    coupon,
    missingForFreeShipping,
    freeShippingProgress: Math.min(100, (afterDiscount / SITE.freeShippingFrom) * 100),
    pixTotal: Math.round(total * (1 - SITE.pixDiscount) * 100) / 100,
    add,
    setQty: (productId, qty, variantId) => dispatch({ t: 'cart/qty', productId, qty, variantId }),
    remove: (productId, variantId) => {
      track({ type: 'remove_from_cart', productId });
      dispatch({ t: 'cart/remove', productId, variantId });
    },
    clear: () => dispatch({ t: 'cart/clear' }),
    applyCoupon,
    removeCoupon: () => dispatch({ t: 'coupon/set', code: null }),
  };
}

export function useWishlist() {
  const { state, dispatch, toast } = useStore();
  return {
    ids: state.wishlist,
    items: state.wishlist.map((id) => productById.get(id)).filter(Boolean) as Product[],
    has: (id: string) => state.wishlist.includes(id),
    toggle: (product: Product) => {
      const adding = !state.wishlist.includes(product.id);
      dispatch({ t: 'wishlist/toggle', productId: product.id });
      if (adding) track({ type: 'add_to_wishlist', productId: product.id });
      toast({
        variant: adding ? 'brand' : 'info',
        title: adding ? 'Salvo nos favoritos ❤️' : 'Removido dos favoritos',
        description: product.shortName,
        action: adding ? { label: 'Ver favoritos', to: '/favoritos' } : undefined,
      });
    },
  };
}

export function useCompare() {
  const { state, dispatch, toast } = useStore();
  return {
    ids: state.compare,
    items: state.compare.map((id) => productById.get(id)).filter(Boolean) as Product[],
    has: (id: string) => state.compare.includes(id),
    toggle: (product: Product) => {
      if (!state.compare.includes(product.id) && state.compare.length >= 4) {
        toast({ variant: 'error', title: 'Limite de comparação', description: 'Você pode comparar até 4 produtos.' });
        return;
      }
      const adding = !state.compare.includes(product.id);
      dispatch({ t: 'compare/toggle', productId: product.id });
      if (adding) track({ type: 'compare', productIds: [...state.compare, product.id] });
      toast({
        variant: adding ? 'brand' : 'info',
        title: adding ? 'Adicionado ao comparador ⚖️' : 'Removido do comparador',
        description: product.shortName,
        action: adding ? { label: 'Comparar', to: '/comparar' } : undefined,
      });
    },
    clear: () => dispatch({ t: 'compare/clear' }),
  };
}

export function useRecentlyViewed() {
  const { state, dispatch } = useStore();
  return {
    items: state.recent.map((id) => productById.get(id)).filter(Boolean) as Product[],
    push: (product: Product) => dispatch({ t: 'recent/push', productId: product.id }),
  };
}

export function useSession() {
  const { state, dispatch, toast } = useStore();
  return {
    user: state.user,
    addresses: state.addresses,
    orders: state.orders,
    isLoggedIn: Boolean(state.user),
    /** Sessão de demonstração: sem backend de autenticação configurado. */
    login: (email: string, name?: string) => {
      const user: User = { ...demoUser, email, name: name || demoUser.name, id: uid() };
      dispatch({ t: 'user/login', user });
      toast({ variant: 'success', title: `Bem-vindo, ${user.name.split(' ')[0]}! 👋`, description: 'Sessão de demonstração iniciada.' });
      return user;
    },
    logout: () => {
      dispatch({ t: 'user/logout' });
      toast({ variant: 'info', title: 'Você saiu da conta' });
    },
    update: (patch: Partial<User>) => dispatch({ t: 'user/update', patch }),
    saveAddress: (address: Address) => dispatch({ t: 'address/save', address }),
    removeAddress: (id: string) => dispatch({ t: 'address/remove', id }),
    createOrder: (order: Order) => dispatch({ t: 'order/create', order }),
    cancelOrder: (id: string) => dispatch({ t: 'order/cancel', id }),
  };
}

export function useAlerts() {
  const { state, dispatch, toast } = useStore();
  return {
    priceAlerts: state.priceAlerts,
    stockAlerts: state.stockAlerts,
    priceTargetFor: (productId: string) => state.priceAlerts.find((a) => a.productId === productId)?.target ?? null,
    setPriceAlert: (productId: string, target: number) => {
      dispatch({ t: 'alert/price', productId, target });
      toast({ variant: 'brand', title: 'Alerta de preço criado 🔔', description: `Avisaremos quando chegar a R$ ${target.toLocaleString('pt-BR')}.` });
    },
    removePriceAlert: (productId: string) => dispatch({ t: 'alert/price-remove', productId }),
    setStockAlert: (productId: string) => {
      dispatch({ t: 'alert/stock', productId });
      toast({ variant: 'brand', title: 'Avisaremos quando voltar ao estoque 🔔' });
    },
  };
}

export function useRecentSearches() {
  const { state, dispatch } = useStore();
  return { recent: state.recentSearches, push: (query: string) => dispatch({ t: 'search/push', query }) };
}

/** Recomendação simples baseada no comportamento local (histórico + favoritos). */
export function useRecommended(limit = 8): Product[] {
  const { state } = useStore();
  return useMemo(() => {
    const seeds = [...state.recent.slice(0, 6), ...state.wishlist.slice(0, 4)]
      .map((id) => productById.get(id))
      .filter(Boolean) as Product[];
    if (!seeds.length) return [...products].sort((a, b) => b.sold - a.sold).slice(0, limit);

    const cats = new Set(seeds.map((p) => p.categorySlug));
    const subs = new Set(seeds.map((p) => p.subcategorySlug));
    const seen = new Set(seeds.map((p) => p.id));
    const avgPrice = seeds.reduce((a, p) => a + p.price, 0) / seeds.length;

    return [...products]
      .filter((p) => !seen.has(p.id))
      .map((p) => {
        let score = 0;
        if (subs.has(p.subcategorySlug)) score += 14;
        if (cats.has(p.categorySlug)) score += 8;
        score -= Math.abs(p.price - avgPrice) / Math.max(avgPrice, 1) * 4;
        score += p.rating * 1.5 + Math.min(p.sold / 900, 4);
        return { p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.p);
  }, [state.recent, state.wishlist, limit]);
}

/**
 * Fotos reais do produto, enviadas pelo admin (ver ProductImageManager).
 * Sem upload, `images` vem vazio e a loja continua usando a ilustração
 * gerada — nenhum outro componente precisa saber a diferença.
 */
export function useProductImages(productId: string) {
  const { state, dispatch, toast } = useStore();
  const images = state.productImages[productId] ?? [];

  return {
    images,
    hasCustomImages: images.length > 0,
    setImages: (next: string[]) => {
      dispatch({ t: 'images/set', productId, images: next });
      toast({ variant: 'success', title: 'Imagens atualizadas ✓', description: `${next.length} ${next.length === 1 ? 'foto salva' : 'fotos salvas'} para este produto.` });
    },
    removeAt: (index: number) => dispatch({ t: 'images/remove', productId, index }),
    makeCover: (index: number) => dispatch({ t: 'images/cover', productId, index }),
    move: (from: number, to: number) => dispatch({ t: 'images/move', productId, from, to }),
    reset: () => {
      dispatch({ t: 'images/reset', productId });
      toast({ variant: 'info', title: 'Ilustração padrão restaurada' });
    },
  };
}
