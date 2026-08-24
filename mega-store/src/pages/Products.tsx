import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ProductListPage } from '@/components/product/ProductListPage';
import { products } from '@/data/products';

export default function Products() {
  return (
    <>
      <Seo title="Todos os produtos" description="Explore o catálogo completo da Mega Store: eletrônicos, celulares, informática, casa, moda e mais." canonical="/produtos" />
      <div className="mx-auto max-w-[1600px] px-3 pt-4 sm:px-4">
        <Breadcrumbs items={[{ label: 'Todos os produtos' }]} />
      </div>
      <ProductListPage title="Todos os produtos" subtitle={`${products.length} produtos no catálogo`} source={products} />
    </>
  );
}
