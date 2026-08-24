import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Badge, Button, Rating } from '@/components/ui/primitives';
import { ProductMedia } from '@/components/product/ProductMedia';
import { useStore } from '@/state/store';
import { askAi, type AiAnswer } from '@/services/ai';
import { integrations } from '@/services/config';
import { brl, installment } from '@/lib/format';
import { track } from '@/services/analytics';

const EXAMPLES = [
  'Quero um celular bom para jogos até R$ 2.000',
  'Preciso de um notebook para estudar',
  'Quero um presente para minha namorada',
  'Qual desses fones tem o melhor cancelamento de ruído?',
  'Preciso equipar meu home office até R$ 3.000',
];

interface Turn { role: 'user' | 'assistant'; content: string; answer?: AiAnswer; }

/** "Comprar com IA": interpreta o pedido em linguagem natural e sugere produtos. */
export function AiShopper() {
  const { ui, setUi } = useStore();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [turns, busy]);

  const send = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    setInput('');
    setTurns((prev) => [...prev, { role: 'user', content: q }]);
    setBusy(true);
    track({ type: 'ai_query', query: q });
    const history = turns.map((t) => ({ role: t.role, content: t.content }));
    const answer = await askAi(q, history);
    setTurns((prev) => [...prev, { role: 'assistant', content: answer.text, answer }]);
    setBusy(false);
  };

  return (
    <Modal
      open={ui.aiOpen}
      onClose={() => setUi({ aiOpen: false })}
      size="lg"
      title={<span className="flex items-center gap-2"><Sparkles size={16} className="text-brand-400" /> Comprar com IA</span>}
      description="Descreva o que você precisa em português — eu procuro no catálogo."
    >
      <div className="flex max-h-[62vh] flex-col">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {turns.length === 0 && (
            <div className="space-y-3">
              <div className="rounded-xl border border-brand-600/35 bg-brand-700/12 p-4">
                <p className="text-[13px] leading-relaxed">
                  Diga o que você procura, para quem, e quanto quer gastar. Eu comparo preço, avaliação e
                  características do catálogo e devolvo as melhores opções.
                </p>
                <p className="mt-2 text-[11.5px] text-mute">
                  {integrations.ai
                    ? 'Conectado ao serviço de IA configurado neste ambiente.'
                    : 'Nenhuma API de IA está configurada neste ambiente — as respostas vêm do motor de busca local do catálogo. Defina VITE_AI_ENDPOINT para usar um modelo de linguagem.'}
                </p>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-dim">Experimente</p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLES.map((e) => (
                    <button key={e} onClick={() => send(e)} className="rounded-full border border-line bg-panel px-3 py-1.5 text-left text-[12px] text-mute transition hover:border-brand-500 hover:text-fg">
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {turns.map((turn, i) => (
            <div key={i} className={turn.role === 'user' ? 'flex justify-end' : ''}>
              {turn.role === 'user' ? (
                <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-brand-600 px-3.5 py-2 text-[13px] text-white">{turn.content}</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2.5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-brand-600/18 text-brand-300"><Sparkles size={14} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="whitespace-pre-line rounded-2xl rounded-tl-sm border border-line bg-panel px-3.5 py-2.5 text-[13px] leading-relaxed">
                        {turn.content}
                      </p>
                      {!turn.answer?.remote && turn.answer?.products.length ? (
                        <p className="mt-1 text-[10.5px] text-dim">Seleção feita pelo motor local sobre o catálogo de demonstração.</p>
                      ) : null}
                    </div>
                  </div>

                  {turn.answer?.products.length ? (
                    <div className="grid gap-2 pl-9 sm:grid-cols-2">
                      {turn.answer.products.map((p) => (
                        <Link
                          key={p.id}
                          to={`/produto/${p.slug}`}
                          onClick={() => setUi({ aiOpen: false })}
                          className="flex gap-2.5 rounded-xl border border-line bg-panel p-2.5 transition hover:border-brand-600/50"
                        >
                          <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-ink-900">
                            <ProductMedia product={p} className="size-full object-contain p-1.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="clamp-2 text-[12px] leading-snug">{p.name}</span>
                            <Rating value={p.rating} count={p.reviewCount} size={10} className="mt-1" />
                            <span className="mt-1 block text-[13px] font-bold">{brl(p.price)}</span>
                            <span className="block text-[10.5px] text-dim">{installment(p.price, p.installments).label}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {turn.answer?.needsHuman && (
                    <div className="pl-9">
                      <Button size="sm" variant="outline" onClick={() => setUi({ aiOpen: false, chatOpen: true })}>
                        Falar com um atendente
                      </Button>
                    </div>
                  )}

                  {turn.answer?.suggestions.length ? (
                    <div className="flex flex-wrap gap-1.5 pl-9">
                      {turn.answer.suggestions.map((s) => (
                        <button key={s} onClick={() => send(s)} className="rounded-full border border-line px-2.5 py-1 text-[11.5px] text-mute transition hover:border-brand-500 hover:text-fg">
                          {s}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          ))}

          {busy && (
            <p className="flex items-center gap-2 pl-9 text-[12.5px] text-dim">
              <Loader2 size={14} className="animate-spin" /> Analisando o catálogo…
            </p>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); void send(input); }}
          className="flex items-center gap-2 border-t border-line p-3"
        >
          <label htmlFor="ai-input" className="sr-only">Descreva o que você procura</label>
          <input
            id="ai-input"
            data-autofocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ex.: quero um notebook leve para faculdade até R$ 3.500"
            className="field flex-1"
            autoComplete="off"
          />
          <Button type="submit" disabled={!input.trim() || busy} aria-label="Enviar">
            <Send size={15} />
          </Button>
        </form>
      </div>
      <div className="border-t border-line px-4 py-2">
        <Badge tone={integrations.ai ? 'success' : 'neutral'}>
          {integrations.ai ? 'IA remota conectada' : 'Motor local · IA não configurada'}
        </Badge>
      </div>
    </Modal>
  );
}
