import { Flame } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ProductListPage } from '@/components/product/ProductListPage';
import { DealsCountdown } from '@/components/home/DealsCountdown';
import { dealsOfTheDay } from '@/data/products';

export default function Deals() {
  return (
    <>
      <Seo title="Ofertas relâmpago" description="Ofertas por tempo limitado com desconto e estoque reduzido — corra antes que acabe." canonical="/ofertas" />
      <div className="mx-auto max-w-[1600px] px-3 pt-4 sm:px-4">
        <Breadcrumbs items={[{ label: 'Ofertas' }]} />
      </div>
      <ProductListPage
        title="🔥 Ofertas relâmpago"
        subtitle="Descontos por tempo limitado — aproveite antes que o estoque acabe"
        source={dealsOfTheDay}
        headerExtra={
          <div className="surface-2 mb-1 flex items-center gap-2.5 px-4 py-3">
            <Flame size={18} className="text-danger" />
            <span className="text-[13px] font-semibold">As ofertas de hoje terminam em</span>
            <DealsCountdown />
          </div>
        }
      />
    </>
  );
}
