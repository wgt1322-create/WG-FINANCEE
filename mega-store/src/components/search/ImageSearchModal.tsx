import { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/state/store';
import { searchByImage } from '@/services/imageSearch';
import { integrations, NotConfiguredError } from '@/services/config';
import type { Product } from '@/types';
import { ProductMedia } from '@/components/product/ProductMedia';
import { Link } from 'react-router-dom';
import { brl } from '@/lib/format';

type Phase = 'idle' | 'camera' | 'preview' | 'searching' | 'results' | 'error';

/** Busca por imagem: câmera do aparelho, galeria ou arquivo. */
export function ImageSearchModal() {
  const { ui, setUi } = useStore();
  const [phase, setPhase] = useState<Phase>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [results, setResults] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => () => { stopCamera(); if (preview) URL.revokeObjectURL(preview); }, [preview]);

  useEffect(() => {
    if (!ui.imageSearchOpen) {
      stopCamera();
      setPhase('idle');
      setResults([]);
      setError('');
      setFile(null);
    }
  }, [ui.imageSearchOpen]);

  const openCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setPhase('camera');
      window.setTimeout(() => { if (videoRef.current) { videoRef.current.srcObject = stream; void videoRef.current.play(); } }, 30);
    } catch {
      setError('Não foi possível acessar a câmera. Verifique a permissão do navegador ou envie uma imagem da galeria.');
      setPhase('error');
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const shot = new File([blob], 'foto.jpg', { type: 'image/jpeg' });
      stopCamera();
      pick(shot);
    }, 'image/jpeg', 0.9);
  };

  const pick = (f: File) => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setPhase('preview');
  };

  const run = async () => {
    if (!file) return;
    setPhase('searching');
    try {
      const res = await searchByImage(file);
      setResults(res.products);
      setPhase('results');
    } catch (err) {
      setError(
        err instanceof NotConfiguredError
          ? 'A busca por imagem precisa de um serviço de visão computacional. Configure VITE_IMAGE_SEARCH_ENDPOINT para ativá-la — nenhum resultado é inventado aqui.'
          : 'O serviço de busca por imagem não respondeu. Tente novamente em instantes.',
      );
      setPhase('error');
    }
  };

  return (
    <Modal
      open={ui.imageSearchOpen}
      onClose={() => setUi({ imageSearchOpen: false })}
      title={<span className="flex items-center gap-2"><Camera size={16} className="text-brand-400" /> Buscar por imagem</span>}
      description="Fotografe ou envie uma imagem para encontrar produtos parecidos."
      size="md"
    >
      <div className="space-y-4 p-5">
        {phase === 'idle' && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={openCamera} className="flex flex-col items-center gap-2 rounded-xl border border-line bg-panel p-6 transition hover:border-brand-500">
                <Camera size={22} className="text-brand-400" />
                <span className="text-[13px] font-semibold">Tirar foto</span>
                <span className="text-[11px] text-dim">Usa a câmera do aparelho</span>
              </button>
              <button onClick={() => inputRef.current?.click()} className="flex flex-col items-center gap-2 rounded-xl border border-line bg-panel p-6 transition hover:border-brand-500">
                <ImageIcon size={22} className="text-brand-400" />
                <span className="text-[13px] font-semibold">Escolher imagem</span>
                <span className="text-[11px] text-dim">Galeria ou arquivo</span>
              </button>
            </div>
            {!integrations.imageSearch && (
              <p className="rounded-lg border border-warning/30 bg-warning/8 p-3 text-[12px] leading-relaxed text-warning">
                A interface está pronta, mas nenhum serviço de visão computacional está configurado neste ambiente.
                Defina <code className="font-mono">VITE_IMAGE_SEARCH_ENDPOINT</code> para conectar o seu modelo — preferimos avisar a inventar resultados.
              </p>
            )}
          </>
        )}

        {phase === 'camera' && (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-line bg-black">
              <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="flex gap-2">
              <Button block onClick={capture}><Camera size={15} /> Capturar</Button>
              <Button variant="outline" onClick={() => { stopCamera(); setPhase('idle'); }}>Cancelar</Button>
            </div>
          </div>
        )}

        {(phase === 'preview' || phase === 'searching') && preview && (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-line">
              <img src={preview} alt="Prévia da imagem enviada" className="max-h-72 w-full object-contain bg-ink-950" />
              <button onClick={() => { setPhase('idle'); setFile(null); }} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-black/70" aria-label="Remover imagem">
                <X size={14} />
              </button>
            </div>
            <Button block onClick={run} loading={phase === 'searching'}>
              {phase === 'searching' ? 'Procurando produtos parecidos…' : 'Buscar produtos parecidos'}
            </Button>
          </div>
        )}

        {phase === 'searching' && (
          <p className="flex items-center justify-center gap-2 text-[12.5px] text-dim"><Loader2 size={14} className="animate-spin" /> Analisando a imagem…</p>
        )}

        {phase === 'results' && (
          results.length ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {results.map((p) => (
                <Link key={p.id} to={`/produto/${p.slug}`} onClick={() => setUi({ imageSearchOpen: false })} className="flex gap-2.5 rounded-xl border border-line bg-panel p-2.5 transition hover:border-brand-600/50">
                  <span className="grid size-14 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="clamp-2 text-[12px]">{p.name}</span>
                    <span className="text-[13px] font-bold">{brl(p.price)}</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-[13px] text-mute">Nenhum produto parecido foi encontrado para esta imagem.</p>
          )
        )}

        {phase === 'error' && (
          <div className="space-y-3">
            <p className="rounded-lg border border-danger/30 bg-danger/8 p-3 text-[12.5px] leading-relaxed text-danger">{error}</p>
            <Button variant="outline" block onClick={() => setPhase('idle')}>Tentar de outro jeito</Button>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ''; }}
        />
        {phase === 'idle' && (
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-dim">
            <Upload size={11} /> A imagem é enviada apenas para o serviço de busca configurado.
          </p>
        )}
      </div>
    </Modal>
  );
}
