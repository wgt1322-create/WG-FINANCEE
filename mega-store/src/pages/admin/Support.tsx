import { useState } from 'react';
import { Image as ImageIcon, Mic, Paperclip, Send, Users } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { AdminHeader, DemoNotice } from '@/components/admin/common';
import { staffConversations } from '@/data/admin/mock';
import { Badge } from '@/components/ui/primitives';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';

const STATUS_TONE = { ativa: 'success', pendente: 'warning', encerrada: 'neutral' } as const;

export default function AdminSupport() {
  const [activeId, setActiveId] = useState(staffConversations[0].id);
  const active = staffConversations.find((c) => c.id === activeId)!;
  const [message, setMessage] = useState('');

  return (
    <>
      <Seo title="Atendimento — Admin" noindex canonical="/admin/atendimento" />
      <AdminHeader title="Central de atendimento" subtitle="Conversas, clientes online e tickets" />
      <DemoNotice text="Central de atendimento pronta para integração — sem backend de chat humano conectado (VITE_SUPPORT_WS_URL)." />

      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat label="Conversas ativas" value={staffConversations.filter((c) => c.status === 'ativa').length} tone="success" />
        <MiniStat label="Pendentes" value={staffConversations.filter((c) => c.status === 'pendente').length} tone="warning" />
        <MiniStat label="Encerradas hoje" value={staffConversations.filter((c) => c.status === 'encerrada').length} tone="neutral" />
      </div>

      <div className="mt-3 grid gap-3 overflow-hidden rounded-xl border border-line lg:grid-cols-[280px_1fr]" style={{ height: 560 }}>
        <aside className="overflow-y-auto border-line bg-panel lg:border-r">
          <div className="flex items-center gap-1.5 border-b border-line-soft px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-dim">
            <Users size={13} /> Conversas
          </div>
          {staffConversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={cn('flex w-full items-start gap-2.5 border-b border-line-soft px-3 py-2.5 text-left transition', c.id === activeId ? 'bg-brand-600/12' : 'hover:bg-panel-3')}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-panel-3 text-[11px] font-bold">{c.customer.split(' ').map((n) => n[0]).join('').slice(0, 2)}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between">
                  <span className="truncate text-[12px] font-semibold">{c.customer}</span>
                  {c.unread > 0 && <span className="grid size-4 shrink-0 place-items-center rounded-full bg-brand-600 text-[9px] font-bold text-white">{c.unread}</span>}
                </span>
                <span className="block truncate text-[11px] text-dim">{c.last}</span>
              </span>
            </button>
          ))}
        </aside>

        <div className="flex min-h-0 flex-col bg-ink-950">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="text-[13px] font-bold">{active.customer}</p>
              <p className="text-[11px] text-dim">Última mensagem {timeAgo(active.at)}</p>
            </div>
            <Badge tone={STATUS_TONE[active.status]}>{active.status}</Badge>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="max-w-[75%] rounded-2xl rounded-tl-sm border border-line bg-panel px-3.5 py-2.5 text-[13px]">{active.last}</div>
          </div>

          <div className="flex items-center gap-2 border-t border-line p-3">
            <button className="btn btn-ghost size-8 rounded-lg p-0 text-mute" aria-label="Anexar imagem"><ImageIcon size={15} /></button>
            <button className="btn btn-ghost size-8 rounded-lg p-0 text-mute" aria-label="Anexar arquivo"><Paperclip size={15} /></button>
            <button className="btn btn-ghost size-8 rounded-lg p-0 text-mute" aria-label="Responder por áudio"><Mic size={15} /></button>
            <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Responder ao cliente…" className="field h-9 flex-1" />
            <button className="btn btn-primary size-9 rounded-lg p-0" aria-label="Enviar resposta"><Send size={14} /></button>
          </div>
        </div>
      </div>
    </>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: number; tone: 'success' | 'warning' | 'neutral' }) {
  const color = tone === 'success' ? 'text-success' : tone === 'warning' ? 'text-warning' : 'text-mute';
  return (
    <div className="surface p-3.5">
      <p className={cn('text-xl font-extrabold tnum', color)}>{value}</p>
      <p className="text-[11px] text-dim">{label}</p>
    </div>
  );
}
