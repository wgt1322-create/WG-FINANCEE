/**
 * Upload de imagens do produto — 100% client-side.
 *
 * Sem um backend de armazenamento (object storage/CDN) conectado, não há
 * onde persistir arquivos de verdade: as imagens são redimensionadas e
 * comprimidas no navegador e guardadas como data URL no localStorage,
 * junto do resto do estado da loja. Isso é suficiente para ver o produto
 * com a foto real na loja (cards, galeria, carrinho), mas é uma solução
 * de demonstração — em produção essas imagens devem ir para um serviço de
 * armazenamento e a loja passa a referenciar a URL pública retornada por ele.
 */

export const MAX_IMAGES_PER_PRODUCT = 6;
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15MB antes de comprimir
const TARGET_MAX_DIMENSION = 900;
const JPEG_QUALITY = 0.82;

export class ImageUploadError extends Error {}

function readAsImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new ImageUploadError('Não foi possível ler esta imagem.')); };
    img.src = url;
  });
}

/** Redimensiona, comprime e devolve uma data URL pronta para <img src>. */
export async function fileToImageDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new ImageUploadError('Envie um arquivo de imagem (JPG, PNG ou WebP).');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageUploadError('Imagem muito grande — o limite é 15MB.');
  }

  const img = await readAsImage(file);
  const scale = Math.min(1, TARGET_MAX_DIMENSION / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ImageUploadError('Este navegador não suporta o processamento de imagem.');

  // fundo branco: fotos com transparência (PNG) não viram pretas em cima do card escuro
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

export async function filesToImageDataUrls(files: File[], onError?: (file: File, err: unknown) => void): Promise<string[]> {
  const out: string[] = [];
  for (const file of files) {
    try {
      out.push(await fileToImageDataUrl(file));
    } catch (err) {
      onError?.(file, err);
    }
  }
  return out;
}

/** Tamanho aproximado (bytes) de uma data URL — usado para avisar sobre o limite do localStorage. */
export const dataUrlBytes = (dataUrl: string) => Math.round((dataUrl.length * 3) / 4);
