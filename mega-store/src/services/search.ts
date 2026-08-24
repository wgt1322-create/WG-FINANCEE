import type { Product } from '@/types';
import { products, catalogBrands } from '@/data/products';
import { categories, subcategories } from '@/data/categories';
import { normalize } from '@/lib/utils';

export type SuggestionKind = 'produto' | 'categoria' | 'marca' | 'termo' | 'recente';

export interface Suggestion {
  kind: SuggestionKind;
  label: string;
  to: string;
  product?: Product;
  meta?: string;
}

/** Índice pré-computado uma única vez (barato: ~125 itens). */
const index = products.map((p) => ({
  product: p,
  haystack: normalize(`${p.name} ${p.brand} ${p.categorySlug} ${p.subcategorySlug ?? ''} ${p.tags.join(' ')} ${p.highlights.join(' ')}`),
  title: normalize(p.name),
}));

export const popularSearches = [
  'smartphone', 'notebook para estudar', 'fone bluetooth', 'smartwatch',
  'cadeira gamer', 'air fryer', 'tênis de corrida', 'monitor 144hz',
];

/** Busca tolerante: casa todos os termos, prioriza início do nome e vendas. */
export function searchProducts(query: string, limit = Infinity): Product[] {
  const q = normalize(query);
  if (!q) return [];
  const terms = q.split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];

  const scored: Array<{ p: Product; s: number }> = [];
  for (const entry of index) {
    let score = 0;
    let matched = 0;
    for (const term of terms) {
      if (entry.title.startsWith(term)) { score += 26; matched++; continue; }
      if (entry.title.includes(term)) { score += 16; matched++; continue; }
      if (entry.haystack.includes(term)) { score += 8; matched++; continue; }
      // tolerância a plural / sufixo simples
      const stem = term.replace(/(s|es|is)$/, '');
      if (stem.length > 3 && entry.haystack.includes(stem)) { score += 5; matched++; }
    }
    if (matched < Math.ceil(terms.length / 2)) continue;
    if (matched === terms.length) score += 12;
    score += entry.product.rating * 1.5 + Math.min(entry.product.sold / 900, 4);
    scored.push({ p: entry.product, s: score });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.p);
}

export function suggest(query: string, recent: string[] = []): Suggestion[] {
  const q = normalize(query);
  if (!q) {
    return recent.slice(0, 5).map((label) => ({ kind: 'recente' as const, label, to: `/busca?q=${encodeURIComponent(label)}` }));
  }

  const out: Suggestion[] = [];

  for (const c of categories) {
    if (normalize(c.name).includes(q)) {
      out.push({ kind: 'categoria', label: c.name, to: `/categoria/${c.slug}`, meta: `${c.productCount} produtos` });
    }
  }
  for (const s of subcategories) {
    if (out.length < 4 && normalize(s.name).includes(q)) {
      out.push({ kind: 'categoria', label: s.name, to: `/categoria/${s.categorySlug}?sub=${s.slug}` });
    }
  }
  for (const b of catalogBrands) {
    if (normalize(b).includes(q)) out.push({ kind: 'marca', label: b, to: `/produtos?marca=${encodeURIComponent(b)}` });
  }
  for (const term of popularSearches) {
    if (normalize(term).includes(q) && !out.some((o) => o.label === term)) {
      out.push({ kind: 'termo', label: term, to: `/busca?q=${encodeURIComponent(term)}` });
    }
  }

  const found = searchProducts(query, 6);
  for (const p of found) {
    out.push({ kind: 'produto', label: p.name, to: `/produto/${p.slug}`, product: p });
  }

  return out.slice(0, 12);
}

/** Sugestão de correção quando a busca não retorna nada. */
export function didYouMean(query: string): string | null {
  const q = normalize(query);
  if (q.length < 4) return null;
  let best: { term: string; d: number } | null = null;
  const pool = [...popularSearches, ...categories.map((c) => c.name), ...catalogBrands];
  for (const term of pool) {
    const d = levenshtein(q, normalize(term));
    if (d <= Math.max(2, Math.floor(q.length / 4)) && (!best || d < best.d)) best = { term, d };
  }
  return best?.term ?? null;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let last = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1));
      last = tmp;
    }
  }
  return prev[b.length];
}
