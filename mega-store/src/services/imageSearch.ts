import type { Product } from '@/types';
import { products } from '@/data/products';
import { backend, integrations, NotConfiguredError } from './config';

export interface ImageSearchResult {
  products: Product[];
  /** Confiança devolvida pelo serviço de visão (0–1). */
  confidence: number;
  remote: boolean;
}

/**
 * Busca por imagem. Requer um endpoint de visão computacional configurado
 * (VITE_IMAGE_SEARCH_ENDPOINT). Sem ele a função avisa que a integração não
 * existe — não inventamos um resultado.
 */
export async function searchByImage(file: File, signal?: AbortSignal): Promise<ImageSearchResult> {
  if (!integrations.imageSearch) throw new NotConfiguredError('Busca por imagem');

  const body = new FormData();
  body.append('image', file);
  const res = await fetch(backend.imageSearchEndpoint, { method: 'POST', body, signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { productIds: string[]; confidence?: number };
  return {
    products: data.productIds.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[],
    confidence: data.confidence ?? 0,
    remote: true,
  };
}

/** Redimensiona no cliente antes do upload — economiza banda e acelera a resposta. */
export async function downscaleImage(file: File, max = 1024): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? file), 'image/webp', 0.82));
}
