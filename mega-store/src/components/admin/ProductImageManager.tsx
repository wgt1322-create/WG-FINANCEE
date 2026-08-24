import { useRef, useState } from 'react';
import { Camera, ImagePlus, RotateCcw, Star, Trash2, Upload } from 'lucide-react';
import type { Product } from '@/types';
import { useProductImages, useStore } from '@/state/store';
import { ProductMedia } from '@/components/product/ProductMedia';
import { Button } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import { dataUrlBytes, filesToImageDataUrls, MAX_IMAGES_PER_PRODUCT } from '@/lib/imageUpload';

const formatKb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Upload de fotos reais do produto — substitui a ilustração gerada em toda
 * a loja assim que há pelo menos uma imagem salva. Processado 100% no
 * navegador (redimensiona, comprime, guarda como data URL no estado local);
 * sem um backend de armazenamento conectado, é assim que uma prévia com
 * fotos reais funciona nesta demonstração — ver src/lib/imageUpload.ts.
 */
export function ProductImageManager({ product }: { product: Product }) {
  const { images, hasCustomImages, setImages, removeAt, makeCover, move, reset } = useProductImages(product.id);
  const { toast } = useStore();
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const remainingSlots = MAX_IMAGES_PER_PRODUCT - images.length;
  const totalBytes = images.reduce((acc, img) => acc + dataUrlBytes(img), 0);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    const accepted = files.slice(0, Math.max(0, remainingSlots));
    if (accepted.length < files.length) {
      toast({
        variant: 'info',
        title: `Limite de ${MAX_IMAGES_PER_PRODUCT} fotos por produto`,
        description: `${files.length - accepted.length} imagem(ns) não foram enviadas — remova alguma foto para adicionar mais.`,
      });
    }
    if (!accepted.length) return;

    setBusy(true);
    const failed: string[] = [];
    const converted = await filesToImageDataUrls(accepted, (file) => failed.push(file.name));
    setBusy(false);

    if (failed.length) {
      toast({ variant: 'error', title: 'Algumas imagens não puderam ser enviadas', description: failed.join(', ') });
    }
    if (converted.length) {
      setImages([...images, ...converted]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-ink-900">
          <ProductMedia product={product} className="size-full object-contain p-2" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold">
            {hasCustomImages ? `${images.length} foto${images.length > 1 ? 's' : ''} enviada${images.length > 1 ? 's' : ''}` : 'Usando ilustração gerada'}
          </p>
          <p className="text-[11px] text-dim">
            {hasCustomImages ? `~${formatKb(totalBytes)} salvos neste navegador` : 'Envie fotos para substituir a ilustração em toda a loja'}
          </p>
        </div>
        {hasCustomImages && (
          <Button type="button" variant="ghost" size="sm" onClick={reset}>
            <RotateCcw size={13} /> Restaurar ilustração
          </Button>
        )}
      </div>

      {/* Área de soltar / selecionar */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleFiles(e.dataTransfer.files); }}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition',
          dragOver ? 'border-brand-500 bg-brand-600/8' : 'border-line bg-ink-900/60',
          remainingSlots <= 0 && 'pointer-events-none opacity-50',
        )}
      >
        <Upload size={20} className="text-brand-400" />
        <p className="text-[12.5px] font-medium">Arraste fotos aqui ou escolha abaixo</p>
        <p className="text-[11px] text-dim">JPG, PNG ou WebP · até {MAX_IMAGES_PER_PRODUCT} fotos · {remainingSlots} restantes</p>
        <div className="mt-1 flex gap-2">
          <Button type="button" variant="outline" size="sm" loading={busy} disabled={remainingSlots <= 0} onClick={() => fileInputRef.current?.click()}>
            <ImagePlus size={13} /> Selecionar arquivos
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={remainingSlots <= 0} onClick={() => cameraInputRef.current?.click()}>
            <Camera size={13} /> Tirar foto
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => { void handleFiles(e.target.files); e.target.value = ''; }}
        />
        {/* capture="environment" pede a câmera do aparelho diretamente no seletor nativo em celulares */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => { void handleFiles(e.target.files); e.target.value = ''; }}
        />
      </div>

      {/* Galeria enviada */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((src, i) => (
            <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-ink-900">
              <img src={src} alt={`Foto ${i + 1} de ${product.name}`} className="size-full object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 flex items-center gap-1 rounded bg-brand-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                  <Star size={9} className="fill-white" /> Capa
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/85 to-transparent p-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                <div className="flex gap-0.5">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                    className="grid size-5 place-items-center rounded text-white disabled:opacity-30"
                    aria-label="Mover para a esquerda"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    disabled={i === images.length - 1}
                    onClick={() => move(i, i + 1)}
                    className="grid size-5 place-items-center rounded text-white disabled:opacity-30"
                    aria-label="Mover para a direita"
                  >
                    ›
                  </button>
                </div>
                <div className="flex gap-0.5">
                  {i !== 0 && (
                    <button type="button" onClick={() => makeCover(i)} className="grid size-5 place-items-center rounded text-white" aria-label="Tornar capa" title="Tornar capa">
                      <Star size={11} />
                    </button>
                  )}
                  <button type="button" onClick={() => removeAt(i)} className="grid size-5 place-items-center rounded text-danger" aria-label="Remover foto" title="Remover">
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
