import { benefits } from '@/data/site';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/common/Reveal';

export function BenefitsStrip() {
  return (
    <section aria-label="Benefícios da loja" className="surface grid grid-cols-2 divide-x divide-y divide-line-soft sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
      {benefits.map((b, i) => (
        <Reveal key={b.title} delay={i * 40} className="flex flex-col items-center gap-1.5 px-3 py-4 text-center">
          <Icon name={b.icon} size={20} className="text-brand-400" />
          <p className="text-[11px] font-bold tracking-wide">{b.title}</p>
          <p className="text-[10.5px] text-dim">{b.text}</p>
        </Reveal>
      ))}
    </section>
  );
}
