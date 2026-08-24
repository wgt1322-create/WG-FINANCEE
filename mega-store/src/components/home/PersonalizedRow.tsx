import { useSession, useRecommended, useRecentlyViewed } from '@/state/store';
import { ProductRail } from '@/components/product/ProductRail';
import { SectionHeader } from '@/components/ui/primitives';
import { Sparkles } from 'lucide-react';

/** "Bem-vindo de volta" — recomendações baseadas no comportamento local. */
export function PersonalizedRow() {
  const { user } = useSession();
  const recent = useRecentlyViewed();
  const recommended = useRecommended(10);

  if (recent.items.length === 0) return null;

  return (
    <section aria-labelledby="personal-heading" className="surface-2 p-4 sm:p-5">
      <SectionHeader
        title={user ? `Bem-vindo de volta, ${user.name.split(' ')[0]} 👋` : 'Recomendado para você'}
        icon={<Sparkles size={16} className="text-brand-400" />}
        id="personal-heading"
      >
        <span className="badge badge-neutral">baseado no seu histórico</span>
      </SectionHeader>
      <ProductRail products={recommended} label="Recomendados para você" />
    </section>
  );
}
