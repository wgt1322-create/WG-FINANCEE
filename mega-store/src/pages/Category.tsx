import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs, breadcrumbJsonLd } from '@/components/common/Breadcrumbs';
import { ProductListPage } from '@/components/product/ProductListPage';
import { EmptyState } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';
import { categoryBySlug } from '@/data/categories';
import { productsByCategory, productsBySubcategory } from '@/data/products';
import { SITE } from '@/data/site';
import { Chip } from '@/components/ui/primitives';

export default function Category() {
  const { slug = '' } = useParams();
  const [params] = useSearchParams();
  const category = categoryBySlug.get(slug);
  const subSlug = params.get('sub');

  const source = useMemo(() => {
    if (!category) return [];
    return subSlug ? productsBySubcategory(subSlug) : productsByCategory(category.slug);
  }, [category, subSlug]);

  if (!category) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<Icon name="Grid3x3" size={22} />}
          title="Categoria não encontrada"
          description="O link pode estar desatualizado. Veja todas as categorias disponíveis."
          action={<Link to="/produtos" className="btn btn-primary btn-md">Ver todos os produtos</Link>}
        />
      </div>
    );
  }

  const activeSub = category.children.find((c) => c.slug === subSlug);

  return (
    <>
      <Seo
        title={activeSub ? `${activeSub.name} — ${category.name}` : category.name}
        description={`${category.name}: confira ${category.productCount} produtos com frete grátis acima de R$ ${SITE.freeShippingFrom} e parcelamento em até 12x.`}
        canonical={`/categoria/${category.slug}`}
        jsonLd={breadcrumbJsonLd([{ label: category.name, to: `/categoria/${category.slug}` }, ...(activeSub ? [{ label: activeSub.name }] : [])], SITE.url)}
      />
      <div className="mx-auto max-w-[1600px] px-3 pt-4 sm:px-4">
        <Breadcrumbs items={[{ label: category.name, to: `/categoria/${category.slug}` }, ...(activeSub ? [{ label: activeSub.name }] : [])]} />
      </div>
      <ProductListPage
        title={activeSub ? activeSub.name : category.name}
        subtitle={`${source.length} produtos`}
        source={source}
        headerExtra={
          <div className="flex flex-wrap gap-1.5">
            <Link to={`/categoria/${category.slug}`}>
              <Chip active={!subSlug}>Todos</Chip>
            </Link>
            {category.children.map((sub) => (
              <Link key={sub.slug} to={`/categoria/${category.slug}?sub=${sub.slug}`}>
                <Chip active={sub.slug === subSlug}>{sub.name}</Chip>
              </Link>
            ))}
          </div>
        }
      />
    </>
  );
}
