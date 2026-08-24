/**
 * Ponte com o backend. Nada aqui simula integrações que não existem:
 * cada serviço informa se está configurado e a UI mostra isso ao usuário.
 * As chaves vêm de variáveis de ambiente (ver .env.example) — nunca do código.
 */
const env = import.meta.env;

export const backend = {
  apiBaseUrl: (env.VITE_API_BASE_URL as string | undefined) || '',
  supabaseUrl: (env.VITE_SUPABASE_URL as string | undefined) || '',
  supabaseAnonKey: (env.VITE_SUPABASE_ANON_KEY as string | undefined) || '',
  aiEndpoint: (env.VITE_AI_ENDPOINT as string | undefined) || '',
  imageSearchEndpoint: (env.VITE_IMAGE_SEARCH_ENDPOINT as string | undefined) || '',
  supportWsUrl: (env.VITE_SUPPORT_WS_URL as string | undefined) || '',
  shippingEndpoint: (env.VITE_SHIPPING_ENDPOINT as string | undefined) || '',
  paymentsEndpoint: (env.VITE_PAYMENTS_ENDPOINT as string | undefined) || '',
  analyticsEndpoint: (env.VITE_ANALYTICS_ENDPOINT as string | undefined) || '',
};

export const integrations = {
  catalog: Boolean(backend.apiBaseUrl || backend.supabaseUrl),
  ai: Boolean(backend.aiEndpoint),
  imageSearch: Boolean(backend.imageSearchEndpoint),
  humanSupport: Boolean(backend.supportWsUrl),
  shipping: Boolean(backend.shippingEndpoint),
  payments: Boolean(backend.paymentsEndpoint),
  analytics: Boolean(backend.analyticsEndpoint),
};

/** true quando a loja está rodando 100% com o catálogo local de demonstração. */
export const isDemoMode = !integrations.catalog;

export class NotConfiguredError extends Error {
  constructor(public integration: string) {
    super(`Integração "${integration}" não configurada.`);
    this.name = 'NotConfiguredError';
  }
}

export async function postJSON<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}
