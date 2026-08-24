import { useMemo, useState } from 'react';
import type { Product } from '@/types';

export type SortKey = 'relevancia' | 'menor-preco' | 'maior-preco' | 'mais-vendidos' | 'melhor-avaliados' | 'novidades';

export interface Filters {
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  onSaleOnly: boolean;
  freeShippingOnly: boolean;
  inStockOnly: boolean;
}

export const emptyFilters: Filters = {
  brands: [], minPrice: null, maxPrice: null, minRating: null,
  onSaleOnly: false, freeShippingOnly: false, inStockOnly: false,
};

const SORTERS: Record<SortKey, (a: Product, b: Product) => number> = {
  relevancia: (a, b) => b.sold * b.rating - a.sold * a.rating,
  'menor-preco': (a, b) => a.price - b.price,
  'maior-preco': (a, b) => b.price - a.price,
  'mais-vendidos': (a, b) => b.sold - a.sold,
  'melhor-avaliados': (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  novidades: (a, b) => new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime(),
};

/** Aplica filtros + ordenação a uma lista de produtos, com estado próprio. */
export function useProductFilters(source: Product[], initialSort: SortKey = 'relevancia') {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>(initialSort);

  const filtered = useMemo(() => {
    let list = source;
    if (filters.brands.length) list = list.filter((p) => filters.brands.includes(p.brand));
    if (filters.minPrice != null) list = list.filter((p) => p.price >= filters.minPrice!);
    if (filters.maxPrice != null) list = list.filter((p) => p.price <= filters.maxPrice!);
    if (filters.minRating != null) list = list.filter((p) => p.rating >= filters.minRating!);
    if (filters.onSaleOnly) list = list.filter((p) => p.oldPrice && p.oldPrice > p.price);
    if (filters.freeShippingOnly) list = list.filter((p) => p.tags.includes('frete-gratis'));
    if (filters.inStockOnly) list = list.filter((p) => p.stock > 0);
    return [...list].sort(SORTERS[sort]);
  }, [source, filters, sort]);

  const activeCount =
    filters.brands.length + (filters.minPrice != null ? 1 : 0) + (filters.maxPrice != null ? 1 : 0) +
    (filters.minRating != null ? 1 : 0) + Number(filters.onSaleOnly) + Number(filters.freeShippingOnly) + Number(filters.inStockOnly);

  return { filters, setFilters, sort, setSort, filtered, activeCount, reset: () => setFilters(emptyFilters) };
}
