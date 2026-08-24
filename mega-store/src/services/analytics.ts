import { backend, integrations } from './config';
import { readLS, writeLS } from '@/lib/storage';

export type AnalyticsEvent =
  | { type: 'view_product'; productId: string }
  | { type: 'add_to_cart'; productId: string; qty: number; value: number }
  | { type: 'remove_from_cart'; productId: string }
  | { type: 'begin_checkout'; value: number; items: number }
  | { type: 'purchase'; orderId: string; value: number }
  | { type: 'search'; query: string; results: number }
  | { type: 'search_no_results'; query: string }
  | { type: 'add_to_wishlist'; productId: string }
  | { type: 'compare'; productIds: string[] }
  | { type: 'chat_open' }
  | { type: 'ai_query'; query: string };

type Stored = { events: Array<AnalyticsEvent & { at: number }>; };

const KEY = 'analytics';
const MAX = 400;

/**
 * Coleta local (usada pela Central de Inteligência do admin) e envio opcional
 * para um endpoint próprio. Nenhum dado sai do dispositivo sem VITE_ANALYTICS_ENDPOINT.
 */
export function track(event: AnalyticsEvent) {
  const store = readLS<Stored>(KEY, { events: [] });
  store.events.push({ ...event, at: Date.now() });
  if (store.events.length > MAX) store.events = store.events.slice(-MAX);
  writeLS(KEY, store);

  if (integrations.analytics && typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
    try {
      navigator.sendBeacon(backend.analyticsEndpoint, new Blob([JSON.stringify(event)], { type: 'application/json' }));
    } catch {
      /* nunca quebra a navegação por causa de analytics */
    }
  }
}

export const readEvents = () => readLS<Stored>(KEY, { events: [] }).events;

export function eventCounts<T extends AnalyticsEvent['type']>(type: T) {
  const counts = new Map<string, number>();
  for (const e of readEvents()) {
    if (e.type !== type) continue;
    const key = 'productId' in e ? e.productId : 'query' in e ? e.query : e.type;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}
