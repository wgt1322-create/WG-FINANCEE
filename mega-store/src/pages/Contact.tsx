import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';
import { SITE } from '@/data/site';

export default function Contact() {
  const { toast, setUi } = useStore();
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast({ variant: 'success', title: 'Mensagem enviada ✓', description: 'Nossa equipe responde em até 24h úteis.' });
  };

  return (
    <>
      <Seo title="Fale conosco" description="Entre em contato com o atendimento da Mega Store." canonical="/contato" />
      <div className="mx-auto max-w-4xl px-4 py-6">
        <Breadcrumbs items={[{ label: 'Contato' }]} />
        <h1 className="mt-2 text-xl font-extrabold">Fale conosco</h1>
        <p className="mt-1 text-[13px] text-mute">{SITE.supportHours}</p>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3">
            <ContactCard icon={<MessageCircle size={16} />} title="Chat ao vivo" text="Resposta imediata pelo assistente" action={<Button size="sm" onClick={() => setUi({ chatOpen: true })}>Iniciar conversa</Button>} />
            <ContactCard icon={<Phone size={16} />} title="Telefone" text={SITE.phone} action={<a href={`tel:${SITE.phone.replace(/\D/g, '')}`} className="btn btn-outline btn-sm">Ligar</a>} />
            <ContactCard icon={<Mail size={16} />} title="E-mail" text={SITE.email} action={<a href={`mailto:${SITE.email}`} className="btn btn-outline btn-sm">Enviar e-mail</a>} />
            <ContactCard icon={<MapPin size={16} />} title="Loja física" text="Av. Central, 1000 — São Paulo/SP" />
          </div>

          <div className="surface p-5">
            {sent ? (
              <p className="rounded-lg border border-success/30 bg-success/8 p-4 text-[13px] text-success">Obrigado! Recebemos sua mensagem e responderemos em breve.</p>
            ) : (
              <form onSubmit={submit} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label className="label">Nome</label><input required className="field" /></div>
                  <div><label className="label">E-mail</label><input required type="email" className="field" /></div>
                </div>
                <div>
                  <label className="label">Assunto</label>
                  <select className="field" defaultValue="">
                    <option value="" disabled>Selecione um assunto</option>
                    <option>Dúvida sobre pedido</option>
                    <option>Pagamento</option>
                    <option>Entrega</option>
                    <option>Trocas e devoluções</option>
                    <option>Outro</option>
                  </select>
                </div>
                <div><label className="label">Mensagem</label><textarea required className="field h-28 resize-none py-2" /></div>
                <Button type="submit" block><Send size={14} /> Enviar mensagem</Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function ContactCard({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="surface flex items-center gap-3 p-3.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-600/15 text-brand-300">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-semibold">{title}</p>
        <p className="truncate text-[11.5px] text-dim">{text}</p>
      </div>
      {action}
    </div>
  );
}
