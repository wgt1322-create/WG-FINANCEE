import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera, Check, CheckCheck, Headset, Image as ImageIcon, MessageCircle, Mic, Paperclip, Send, Smile, X,
} from 'lucide-react';
import { cn, uid } from '@/lib/utils';
import { useStore } from '@/state/store';
import { ProductMedia } from '@/components/product/ProductMedia';
import { productById } from '@/data/products';
import { brl } from '@/lib/format';
import { time } from '@/lib/format';
import { AudioRecorder } from './AudioRecorder';
import { botReply, QUICK_REPLIES, WELCOME_MESSAGE } from '@/services/chatBot';
import type { Attachment, ChatMessage } from './types';
import { track } from '@/services/analytics';
import { readLS, writeLS } from '@/lib/storage';

const EMOJIS = ['😀', '😍', '👍', '🙏', '🎉', '😅', '❤️', '🤔', '👏', '🔥', '✅', '📦'];
const STORAGE_KEY = 'chat:v1';

function seedMessages(): ChatMessage[] {
  return [{ id: uid(), author: 'assistente', text: WELCOME_MESSAGE, at: Date.now(), status: 'lido', quickReplies: QUICK_REPLIES.map((q) => `${q.icon} ${q.label}`) }];
}

export function ChatWidget() {
  const { ui, setUi } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>(() => readLS(STORAGE_KEY, null) ?? seedMessages());
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [attachMenu, setAttachMenu] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<Attachment[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const openedOnce = useRef(false);

  useEffect(() => { writeLS(STORAGE_KEY, messages); }, [messages]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, typing, ui.chatOpen]);
  useEffect(() => { if (ui.chatOpen && !openedOnce.current) { openedOnce.current = true; track({ type: 'chat_open' }); } }, [ui.chatOpen]);

  const pushClient = (msg: Omit<ChatMessage, 'id' | 'author' | 'at' | 'status'>) => {
    const message: ChatMessage = { id: uid(), author: 'cliente', at: Date.now(), status: 'enviando', ...msg };
    setMessages((prev) => [...prev, message]);
    window.setTimeout(() => setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, status: 'enviado' } : m))), 350);
    window.setTimeout(() => setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, status: 'lido' } : m))), 900);
    return message;
  };

  const respond = (text: string) => {
    setTyping(true);
    window.setTimeout(() => {
      const reply = botReply(text);
      setTyping(false);
      if (reply.author === 'sistema') {
        setMessages((prev) => [...prev, reply]);
        setConnecting(true);
        window.setTimeout(() => {
          setConnecting(false);
          setMessages((prev) => [...prev, {
            id: uid(), author: 'atendente', at: Date.now(), status: 'lido',
            text: 'Nenhum atendente humano está conectado neste ambiente de demonstração. Preparamos a estrutura de handoff — basta ligar o backend de atendimento (VITE_SUPPORT_WS_URL) para receber conversas reais aqui.',
          }]);
        }, 1800);
      } else {
        setMessages((prev) => [...prev, reply]);
      }
    }, 620 + Math.random() * 500);
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed && pendingFiles.length === 0) return;
    pushClient({ text: trimmed || undefined, attachments: pendingFiles.length ? pendingFiles : undefined });
    setInput('');
    setPendingFiles([]);
    respond(trimmed || 'Enviei um anexo.');
  };

  const onPickFiles = (files: FileList | null, kind: Attachment['kind']) => {
    if (!files?.length) return;
    const next: Attachment[] = Array.from(files).slice(0, 4).map((f) => ({
      id: uid(), kind, name: f.name, size: f.size, mime: f.type, url: URL.createObjectURL(f),
    }));
    setPendingFiles((prev) => [...prev, ...next]);
    setAttachMenu(false);
  };

  const sendAudio = (blob: Blob, seconds: number) => {
    setRecording(false);
    pushClient({ attachments: [{ id: uid(), kind: 'audio', name: 'Áudio', size: blob.size, mime: blob.type, url: URL.createObjectURL(blob), duration: seconds }] });
    respond('Enviei um áudio.');
  };

  return (
    <>
      {/* Balão flutuante */}
      <button
        type="button"
        onClick={() => setUi({ chatOpen: !ui.chatOpen })}
        className={cn(
          'fixed bottom-[calc(env(safe-area-inset-bottom)+16px)] right-4 z-[90] grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow transition-transform hover:scale-105 active:scale-95 lg:bottom-6',
          ui.chatOpen && 'scale-90 opacity-0 pointer-events-none',
        )}
        aria-label="Abrir chat de atendimento"
        aria-expanded={ui.chatOpen}
      >
        <MessageCircle size={24} />
        <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-danger text-[9px] font-bold ring-2 ring-ink-950">1</span>
      </button>

      {ui.chatOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Mega Assistente"
          className="fixed inset-0 z-[95] flex flex-col bg-ink-950 sm:inset-auto sm:bottom-6 sm:right-4 sm:h-[600px] sm:max-h-[85vh] sm:w-[380px] sm:rounded-2xl sm:border sm:border-line sm:shadow-pop anim-scale-in"
        >
          {/* Cabeçalho */}
          <header className="flex items-center gap-3 border-b border-line bg-gradient-to-r from-brand-700 to-brand-600 px-4 py-3 sm:rounded-t-2xl">
            <span className="grid size-9 place-items-center rounded-full bg-white/15"><Headset size={18} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-white">Mega Assistente</p>
              <p className="flex items-center gap-1 text-[11px] text-white/80">
                <span className="size-1.5 rounded-full bg-success" /> {connecting ? 'Conectando a um especialista…' : 'Online agora'}
              </p>
            </div>
            <button onClick={() => setUi({ chatOpen: false })} className="grid size-8 place-items-center rounded-lg text-white/85 transition hover:bg-white/10" aria-label="Fechar chat">
              <X size={16} />
            </button>
          </header>

          {/* Mensagens */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-ink-950 px-3 py-4">
            {messages.map((m) => <Bubble key={m.id} message={m} onQuickReply={send} />)}
            {typing && (
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line bg-panel px-3 py-2.5 w-fit">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-dim" style={{ animation: 'typing 1.1s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Anexos pendentes */}
          {pendingFiles.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-t border-line-soft bg-panel px-3 py-2">
              {pendingFiles.map((f) => (
                <div key={f.id} className="relative shrink-0">
                  {f.kind === 'image' ? (
                    <img src={f.url} alt={f.name} className="size-14 rounded-lg object-cover" />
                  ) : (
                    <div className="grid size-14 place-items-center rounded-lg border border-line bg-ink-900 px-1 text-center text-[9px] text-mute">{f.name.slice(0, 10)}</div>
                  )}
                  <button
                    onClick={() => setPendingFiles((prev) => prev.filter((x) => x.id !== f.id))}
                    className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-danger text-white"
                    aria-label="Remover anexo"
                  >
                    <X size={9} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Emoji picker */}
          {emojiOpen && (
            <div className="grid grid-cols-6 gap-1 border-t border-line-soft bg-panel p-2">
              {EMOJIS.map((e) => (
                <button key={e} onClick={() => setInput((v) => v + e)} className="rounded-lg py-1.5 text-lg transition hover:bg-panel-3">{e}</button>
              ))}
            </div>
          )}

          {/* Composer */}
          <div className="flex items-center gap-1.5 border-t border-line bg-ink-900 p-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] sm:rounded-b-2xl sm:pb-2.5">
            {recording ? (
              <AudioRecorder onSend={sendAudio} onCancel={() => setRecording(false)} />
            ) : (
              <>
                <div className="relative">
                  <button type="button" onClick={() => setAttachMenu((v) => !v)} className="btn btn-ghost size-9 rounded-lg p-0 text-mute" aria-label="Anexar" aria-expanded={attachMenu}>
                    <Paperclip size={17} />
                  </button>
                  {attachMenu && (
                    <div className="absolute bottom-[calc(100%+8px)] left-0 z-10 w-44 overflow-hidden rounded-xl border border-line bg-panel shadow-pop anim-fade-up">
                      <button onClick={() => cameraInputRef.current?.click()} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-[12.5px] transition hover:bg-panel-3"><Camera size={15} className="text-brand-400" /> Câmera</button>
                      <button onClick={() => galleryInputRef.current?.click()} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-[12.5px] transition hover:bg-panel-3"><ImageIcon size={15} className="text-brand-400" /> Galeria</button>
                      <button onClick={() => fileInputRef.current?.click()} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-[12.5px] transition hover:bg-panel-3"><Paperclip size={15} className="text-brand-400" /> Arquivo</button>
                    </div>
                  )}
                </div>

                <button type="button" onClick={() => setEmojiOpen((v) => !v)} className="btn btn-ghost size-9 rounded-lg p-0 text-mute" aria-label="Emojis" aria-expanded={emojiOpen}>
                  <Smile size={17} />
                </button>

                <label htmlFor="chat-input" className="sr-only">Digite sua mensagem</label>
                <input
                  id="chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && send(input)}
                  placeholder="Digite sua mensagem…"
                  className="field h-9 flex-1"
                  autoComplete="off"
                />

                {input.trim() || pendingFiles.length ? (
                  <button type="button" onClick={() => send(input)} className="btn btn-primary size-9 rounded-lg p-0" aria-label="Enviar mensagem">
                    <Send size={15} />
                  </button>
                ) : (
                  <button type="button" onClick={() => setRecording(true)} className="btn btn-ghost size-9 rounded-lg p-0 text-mute" aria-label="Gravar áudio">
                    <Mic size={17} />
                  </button>
                )}
              </>
            )}
          </div>

          <input ref={fileInputRef} type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => { onPickFiles(e.target.files, 'file'); e.target.value = ''; }} />
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { onPickFiles(e.target.files, 'image'); e.target.value = ''; }} />
          <input ref={galleryInputRef} type="file" multiple accept="image/*" className="sr-only" onChange={(e) => { onPickFiles(e.target.files, 'image'); e.target.value = ''; }} />
        </div>
      )}
    </>
  );
}

function Bubble({ message, onQuickReply }: { message: ChatMessage; onQuickReply: (text: string) => void }) {
  const isClient = message.author === 'cliente';
  const isSystem = message.author === 'sistema';

  if (isSystem) {
    return <p className="mx-auto w-fit rounded-full bg-panel-3 px-3 py-1 text-[11px] text-mute">{message.text}</p>;
  }

  return (
    <div className={cn('flex flex-col gap-1.5', isClient ? 'items-end' : 'items-start')}>
      <div className={cn('flex max-w-[86%] flex-col gap-1.5', isClient ? 'items-end' : 'items-start')}>
        {message.attachments?.map((a) => (
          <div key={a.id} className={cn('overflow-hidden rounded-2xl', isClient ? 'rounded-br-sm' : 'rounded-tl-sm')}>
            {a.kind === 'image' && <img src={a.url} alt={a.name} className="max-h-52 max-w-full object-cover" />}
            {a.kind === 'audio' && (
              <div className="flex items-center gap-2 border border-line bg-panel px-3 py-2">
                <Mic size={14} className="text-brand-400" />
                <span className="text-[12px] tnum">🎤 {String(Math.floor((a.duration ?? 0) / 60)).padStart(2, '0')}:{String((a.duration ?? 0) % 60).padStart(2, '0')}</span>
              </div>
            )}
            {a.kind === 'file' && (
              <div className="flex items-center gap-2 border border-line bg-panel px-3 py-2 text-[12px]">
                <Paperclip size={14} className="text-brand-400" /> {a.name}
              </div>
            )}
          </div>
        ))}
        {message.text && (
          <p className={cn(
            'whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
            isClient ? 'rounded-br-sm bg-brand-600 text-white' : 'rounded-tl-sm border border-line bg-panel',
          )}>
            {message.text}
          </p>
        )}
      </div>

      {message.products && message.products.length > 0 && (
        <div className="grid w-full max-w-[86%] gap-1.5">
          {message.products.map((id) => {
            const p = productById.get(id);
            if (!p) return null;
            return (
              <Link key={id} to={`/produto/${p.slug}`} className="flex items-center gap-2 rounded-xl border border-line bg-panel p-2 transition hover:border-brand-600/50">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900"><ProductMedia product={p} className="size-full object-contain p-1" /></span>
                <span className="min-w-0 flex-1">
                  <span className="clamp-1 block text-[11.5px]">{p.name}</span>
                  <span className="text-[12px] font-bold">{brl(p.price)}</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {message.quickReplies && message.quickReplies.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {message.quickReplies.map((q) => (
            <button key={q} onClick={() => onQuickReply(q)} className="rounded-full border border-line bg-panel px-2.5 py-1 text-[11.5px] text-mute transition hover:border-brand-500 hover:text-fg">
              {q}
            </button>
          ))}
        </div>
      )}

      <span className="flex items-center gap-1 px-1 text-[10px] text-dim">
        {time(message.at)}
        {isClient && message.status === 'lido' && <CheckCheck size={11} className="text-brand-400" />}
        {isClient && message.status === 'enviado' && <Check size={11} />}
      </span>
    </div>
  );
}
