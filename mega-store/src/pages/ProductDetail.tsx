import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { HelpCircle, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { productBySlug, relatedProducts } from '@/data/products';
import { categoryBySlug, subcategoryBySlug } from '@/data/categories';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs, breadcrumbJsonLd } from '@/components/common/Breadcrumbs';
import { ProductMedia } from '@/components/product/ProductMedia';
import { BuyBox } from '@/components/product/BuyBox';
import { ReviewsPanel } from '@/components/product/ReviewsPanel';
import { BundleOffer } from '@/components/product/BundleOffer';
import { ProductRail } from '@/components/product/ProductRail';
import { Tabs } from '@/components/ui/Tabs';
import { Accordion } from '@/components/ui/Accordion';
import { Rating } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';
import { useProductImages, useRecentlyViewed } from '@/state/store';
import { SITE } from '@/data/site';
import { track } from '@/services/analytics';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const product = productBySlug.get(slug);
  const [variantId, setVariantId] = useState(product?.variants[0]?.id);
  const [storage, setStorage] = useState(product?.storages?.[0]?.label);
  const [thumb, setThumb] = useState(0);
  const mediaRef = useRef<HTMLDivElement>(null);
  const recent = useRecentlyViewed();
  const productImages = useProductImages(product?.id ?? '');

  useEffect(() => {
    if (!product) return;
    setVariantId(product.variants[0]?.id);
    setStorage(product.storages?.[0]?.label);
    setThumb(0);
    recent.push(product);
    track({ type: 'view_product', productId: product.id });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<Icon name="Package" size={22} />}
          title="Produto não encontrado"
          description="Esse link pode estar desatualizado ou o produto não existe mais no catálogo."
          action={<Link to="/produtos" className="btn btn-primary btn-md">Ver todos os produtos</Link>}
        />
      </div>
    );
  }

  const category = categoryBySlug.get(product.categorySlug);
  const subcategory = product.subcategorySlug ? subcategoryBySlug.get(product.subcategorySlug) : undefined;
  const variant = product.variants.find((v) => v.id === variantId);
  const thumbs = productImages.hasCustomImages ? productImages.images : [product.art, product.art, product.art, product.art];
  const related = relatedProducts(product, 12);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    brand: { '@type': 'Brand', name: product.brand },
    description: product.description,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BRL',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${SITE.url}/produto/${product.slug}`,
    },
    aggregateRating: product.reviewCount > 0 ? { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount } : undefined,
  };

  return (
    <>
      <Seo
        title={product.name}
        description={product.description.slice(0, 155)}
        canonical={`/produto/${product.slug}`}
        type="product"
        image={`${SITE.url}${product.art}`}
        jsonLd={[
          productJsonLd,
          breadcrumbJsonLd(
            [
              ...(category ? [{ label: category.name, to: `/categoria/${category.slug}` }] : []),
              ...(subcategory ? [{ label: subcategory.name, to: `/categoria/${product.categorySlug}?sub=${subcategory.slug}` }] : []),
              { label: product.shortName },
            ],
            SITE.url,
          ),
        ]}
      />

      <div className="mx-auto max-w-[1600px] px-3 py-4 sm:px-4">
        <Breadcrumbs
          items={[
            ...(category ? [{ label: category.name, to: `/categoria/${category.slug}` }] : []),
            ...(subcategory ? [{ label: subcategory.name, to: `/categoria/${product.categorySlug}?sub=${subcategory.slug}` }] : []),
            { label: product.shortName },
          ]}
        />

        <div className="mt-4 grid gap-6 lg:grid-cols-[72px_1fr_380px]">
          {/* Miniaturas */}
          <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:flex-col lg:overflow-visible">
            {thumbs.map((_, i) => (
              <button
                key={i}
                onClick={() => setThumb(i)}
                aria-label={`Imagem ${i + 1}`}
                aria-current={thumb === i}
                className={`grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border bg-ink-900 transition ${thumb === i ? 'border-brand-500' : 'border-line hover:border-mute'}`}
              >
                <ProductMedia product={product} palette={variant?.palette} index={i} className="size-full object-contain p-1" />
              </button>
            ))}
          </div>

          {/* Mídia principal */}
          <div className="order-1 lg:order-2">
            <div ref={mediaRef} className="product-media grid aspect-square place-items-center rounded-2xl">
              <ProductMedia product={product} palette={variant?.palette} index={thumb} className="size-full object-contain p-10" eager />
            </div>

            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-400">{product.brand}</p>
              <h1 className="mt-1 text-xl font-extrabold leading-snug sm:text-2xl">{product.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <Rating value={product.rating} count={product.reviewCount} />
                <span className="text-dim">·</span>
                <span className="text-[12px] text-mute">{product.sold}+ vendidos</span>
                {product.stock <= 8 && <span className="badge badge-warning">Últimas unidades</span>}
              </div>

              <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[12.5px] text-mute">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-400" /> {h}
                  </li>
                ))}
              </ul>

              <div className="mt-5 grid grid-cols-3 gap-2 text-[11px] text-mute sm:hidden">
                <MiniBenefit icon={<Truck size={14} />} text="Frete grátis" />
                <MiniBenefit icon={<ShieldCheck size={14} />} text="Compra segura" />
                <MiniBenefit icon={<RefreshCw size={14} />} text="Troca fácil" />
              </div>
            </div>
          </div>

          {/* Buy box */}
          <div className="order-3">
            <div className="lg:sticky lg:top-[70px]">
              <BuyBox
                product={product}
                variantId={variantId}
                onVariantChange={setVariantId}
                storage={storage}
                onStorageChange={setStorage}
                mediaRef={mediaRef}
              />
            </div>
          </div>
        </div>

        <div className="mt-8"><BundleOffer product={product} /></div>

        {/* Tabs: descrição, especificações, avaliações, perguntas */}
        <div className="surface mt-8 p-4 sm:p-5">
          <Tabs
            items={[
              { id: 'descricao', label: 'Descrição', content: <p className="max-w-3xl text-[13.5px] leading-relaxed text-mute text-pretty">{product.description}</p> },
              {
                id: 'especificacoes', label: 'Especificações',
                content: (
                  <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                    {product.specs.map((s, i) => (
                      <div key={i} className="flex justify-between border-b border-line-soft py-2 text-[12.5px]">
                        <span className="text-mute">{s.label}</span>
                        <span className="text-right font-medium">{s.value}</span>
                      </div>
                    ))}
                  </div>
                ),
              },
              { id: 'avaliacoes', label: `Avaliações (${product.reviewCount})`, content: <ReviewsPanel product={product} /> },
              {
                id: 'perguntas', label: 'Perguntas',
                content: (
                  <Accordion
                    items={product.questions.map((q) => ({
                      q: <span className="flex items-center gap-2"><HelpCircle size={14} className="text-brand-400" /> {q.q}</span>,
                      a: q.a,
                    }))}
                  />
                ),
              },
            ]}
          />
        </div>

        {related.length > 0 && (
          <section className="mt-8">
            <h2 className="section-title mb-3">Você também pode gostar</h2>
            <ProductRail products={related} label="Produtos relacionados" />
          </section>
        )}

        {recent.items.filter((p) => p.id !== product.id).length > 0 && (
          <section className="mt-8">
            <h2 className="section-title mb-3">Vistos recentemente</h2>
            <ProductRail products={recent.items.filter((p) => p.id !== product.id)} label="Vistos recentemente" />
          </section>
        )}
      </div>
    </>
  );
}

function MiniBenefit({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-line bg-panel py-2">
      <span className="text-brand-400">{icon}</span>
      {text}
    </div>
  );
}
