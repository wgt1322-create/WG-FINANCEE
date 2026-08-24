import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Send, Square, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Gravador de áudio com MediaRecorder: gravar, pausar, cancelar e enviar. */
export function AudioRecorder({
  onSend, onCancel,
}: { onSend: (blob: Blob, seconds: number) => void; onCancel: () => void }) {
  const [state, setState] = useState<'idle' | 'gravando' | 'pausado' | 'pronto' | 'negado'>('idle');
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(28).fill(4));
  const [blob, setBlob] = useState<Blob | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const tickRef = useRef<number>(0);

  const cleanup = () => {
    window.clearInterval(tickRef.current);
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    void audioCtxRef.current?.close().catch(() => {});
    streamRef.current = null;
    audioCtxRef.current = null;
  };

  useEffect(() => cleanup, []);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      recorder.onstop = () => {
        setBlob(new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' }));
        setState('pronto');
      };
      recorder.start();
      recorderRef.current = recorder;
      setState('gravando');
      setSeconds(0);
      tickRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);

      // Visualização do nível de áudio
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setLevels((prev) => [...prev.slice(1), Math.max(4, Math.min(26, (avg / 255) * 34 + 4))]);
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      setState('negado');
    }
  };

  const stop = () => {
    recorderRef.current?.stop();
    window.clearInterval(tickRef.current);
    cancelAnimationFrame(rafRef.current);
  };

  const togglePause = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (rec.state === 'recording') {
      rec.pause();
      window.clearInterval(tickRef.current);
      setState('pausado');
    } else {
      rec.resume();
      tickRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
      setState('gravando');
    }
  };

  const cancel = () => { stop(); cleanup(); onCancel(); };

  if (state === 'idle') {
    return (
      <button type="button" onClick={start} className="btn btn-ghost size-9 rounded-lg p-0 text-mute" aria-label="Gravar áudio" title="Gravar áudio">
        <Mic size={17} />
      </button>
    );
  }

  if (state === 'negado') {
    return (
      <div className="flex flex-1 items-center gap-2 rounded-xl border border-danger/35 bg-danger/8 px-3 py-2 text-[11.5px] text-danger">
        <span className="flex-1">Permissão de microfone negada. Libere o acesso nas configurações do navegador.</span>
        <button onClick={onCancel} className="btn btn-ghost btn-sm">Fechar</button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-ink-900 px-2.5 py-1.5">
      <button type="button" onClick={cancel} className="btn btn-ghost size-7 rounded-md p-0 text-danger" aria-label="Cancelar gravação">
        <Trash2 size={14} />
      </button>

      <span className={cn('flex items-center gap-1.5 text-[12px] font-semibold tnum', state === 'gravando' ? 'text-danger' : 'text-mute')}>
        <span className={cn('size-2 rounded-full bg-danger', state === 'gravando' && 'anim-pulse-ring')} aria-hidden="true" />
        🎤 {fmt(seconds)}
      </span>

      <span className="flex h-7 flex-1 items-center gap-px overflow-hidden" aria-hidden="true">
        {levels.map((h, i) => (
          <span key={i} className="w-full rounded-full bg-brand-500/70 transition-[height] duration-100" style={{ height: `${state === 'pausado' ? 4 : h}px` }} />
        ))}
      </span>

      {state !== 'pronto' && (
        <button type="button" onClick={togglePause} className="btn btn-ghost size-7 rounded-md p-0" aria-label={state === 'gravando' ? 'Pausar' : 'Continuar'}>
          {state === 'gravando' ? <Pause size={14} /> : <Play size={14} />}
        </button>
      )}

      {state === 'pronto' ? (
        <button type="button" onClick={() => blob && onSend(blob, seconds)} className="btn btn-primary size-7 rounded-md p-0" aria-label="Enviar áudio">
          <Send size={13} />
        </button>
      ) : (
        <button type="button" onClick={stop} className="btn btn-primary size-7 rounded-md p-0" aria-label="Finalizar gravação">
          <Square size={12} />
        </button>
      )}
    </div>
  );
}
