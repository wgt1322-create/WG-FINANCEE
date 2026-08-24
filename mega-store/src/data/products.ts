import type { Product, Review, Spec, Variant } from '@/types';
import { seeded, slugify } from '@/lib/utils';
import { PALETTE_LABEL } from '@/lib/art';
import { categories } from './categories';
import { seeds } from './catalog-seed';

/**
 * Constrói o catálogo de demonstração a partir das sementes.
 * Todos os números derivados usam um PRNG com semente fixa: o catálogo é
 * idêntico em toda recarga, o que mantém a navegação coerente.
 *
 * ⚠️ Notas, avaliações e comentários são conteúdo de DEMONSTRAÇÃO — a UI
 * sinaliza isso ao usuário (ver <DemoNotice />) e nunca os apresenta como reais.
 */

const REVIEW_TEMPLATES: Array<{ title: string; body: string; pros: string[]; cons: string[] }> = [
  {
    title: 'Superou o que eu esperava',
    body: 'Chegou antes do prazo e muito bem embalado. A qualidade de acabamento impressiona pelo preço pago e o uso no dia a dia tem sido tranquilo.',
    pros: ['Acabamento', 'Entrega rápida'], cons: ['Manual pouco detalhado'],
  },
  {
    title: 'Bom produto, com uma ressalva',
    body: 'Cumpre o que promete e atende bem para o uso que eu precisava. O único ponto é que eu esperava um acessório a mais na caixa.',
    pros: ['Custo-benefício'], cons: ['Poucos acessórios inclusos'],
  },
  {
    title: 'Uso diário há algumas semanas',
    body: 'Depois de algumas semanas de uso continua funcionando muito bem. Recomendo para quem procura algo confiável sem gastar demais.',
    pros: ['Confiável', 'Fácil de usar'], cons: [],
  },
  {
    title: 'Valeu cada centavo',
    body: 'Comprei na promoção e valeu muito a pena. A diferença em relação ao modelo anterior que eu tinha é bem perceptível.',
    pros: ['Desempenho', 'Preço na promoção'], cons: ['Some mais rápido do estoque'],
  },
  {
    title: 'Atendeu, mas dá para melhorar',
    body: 'Funciona bem no geral. Achei que poderia ser um pouco mais leve, mas nada que atrapalhe o uso.',
    pros: ['Funciona como descrito'], cons: ['Um pouco pesado'],
  },
];

const QUESTION_TEMPLATES = [
  { q: 'O produto tem nota fiscal e garantia?', a: 'Sim. Todos os pedidos saem com nota fiscal eletrônica e garantia de 12 meses do fabricante, além de 7 dias para arrependimento.' },
  { q: 'Qual o prazo de entrega para a minha região?', a: 'O prazo aparece na página do produto assim que você informa o CEP. Para capitais, a maior parte dos pedidos chega em 2 a 4 dias úteis.' },
  { q: 'Posso parcelar sem juros?', a: 'Sim, em até 12x sem juros no cartão de crédito. No Pix há 5% de desconto à vista.' },
  { q: 'Como funciona a troca?', a: 'Você tem 7 dias para desistência e 30 dias para troca por defeito. A retirada é agendada pela sua conta, sem custo.' },
];

function buildVariants(seedName: string, palettes: string[] | undefined, rnd: () => number): Variant[] {
  const list = palettes?.length ? palettes : ['graphite'];
  return list.map((palette, i) => ({
    id: `${slugify(seedName)}-${palette}`,
    label: PALETTE_LABEL[palette] ?? palette,
    palette,
    priceDelta: 0,
    stock: 3 + Math.floor(rnd() * 40) + (i === 0 ? 12 : 0),
  }));
}

function buildSpecs(attributes: Record<string, string | number>, brand: string): Spec[] {
  const specs: Spec[] = Object.entries(attributes).map(([label, value]) => ({
    group: 'Ficha técnica',
    label: label.replace(/_/g, ' '),
    value: String(value),
  }));
  specs.push(
    { group: 'Geral', label: 'Marca', value: brand },
    { group: 'Geral', label: 'Garantia', value: '12 meses do fabricante' },
    { group: 'Geral', label: 'Origem', value: 'Nacional / Importado' },
  );
  return specs;
}

function buildReviews(id: string, rating: number, rnd: () => number): Review[] {
  const total = 3 + Math.floor(rnd() * 3);
  return Array.from({ length: total }, (_, i) => {
    const template = REVIEW_TEMPLATES[(i * 2 + Math.floor(rnd() * 5)) % REVIEW_TEMPLATES.length];
    const stars = Math.max(3, Math.min(5, Math.round(rating + (rnd() - 0.45))));
    return {
      id: `${id}-r${i}`,
      author: `Cliente ${String.fromCharCode(65 + i)}. (demonstração)`,
      rating: stars,
      title: template.title,
      body: template.body,
      date: new Date(Date.now() - (i + 1) * 86400000 * (3 + Math.floor(rnd() * 20))).toISOString(),
      pros: template.pros,
      cons: template.cons,
      helpful: Math.floor(rnd() * 40),
      verified: rnd() > 0.25,
      media: rnd() > 0.7 ? 1 + Math.floor(rnd() * 3) : 0,
    } satisfies Review;
  });
}

export const products: Product[] = seeds.map((seed, index) => {
  const rnd = seeded(index * 7919 + 13);
  const id = `p${String(index + 1).padStart(3, '0')}`;
  const rating = Math.round((4.1 + rnd() * 0.85) * 10) / 10;
  const reviewCount = 18 + Math.floor(rnd() * 2400);
  const stock = Math.floor(rnd() * 90) + 2;
  const sold = 40 + Math.floor(rnd() * 3200);
  const views = sold * (6 + Math.floor(rnd() * 14));
  const installments = seed.p < 80 ? 3 : seed.p < 200 ? 6 : 12;
  const isDeal = Boolean(seed.o && seed.o > seed.p);
  const releasedAt = new Date(Date.now() - Math.floor(rnd() * 420) * 86400000).toISOString();

  const tags: Product['tags'] = [];
  if (isDeal) tags.push('oferta');
  if (sold > 2200) tags.push('mais-vendido');
  if (Date.now() - new Date(releasedAt).getTime() < 45 * 86400000) tags.push('novidade');
  if (seed.p >= 199) tags.push('frete-gratis');
  if (stock <= 8) tags.push('ultimas-unidades');
  if (seed.p > 5000) tags.push('exclusivo');

  return {
    id,
    slug: slugify(seed.n),
    name: seed.n,
    shortName: seed.n.length > 38 ? `${seed.n.slice(0, 36).trimEnd()}…` : seed.n,
    brand: seed.b,
    categorySlug: seed.c,
    subcategorySlug: seed.s,
    art: seed.a,
    price: seed.p,
    oldPrice: seed.o,
    pixPrice: Math.round(seed.p * 0.95 * 100) / 100,
    installments,
    rating,
    reviewCount,
    stock,
    sold,
    views,
    tags,
    variants: buildVariants(seed.n, seed.pal, rnd),
    storages: seed.st?.map((label, i) => ({ label, priceDelta: i * Math.round(seed.p * 0.12) })),
    highlights: seed.hi ?? ['Produto com garantia de 12 meses', 'Enviado por Mega Store'],
    description:
      `${seed.n} da linha ${seed.b}. ` +
      (seed.hi?.join('. ') ?? 'Produto selecionado pela curadoria da Mega Store.') +
      '. Acompanha manual e garantia de 12 meses. Produto de catálogo de demonstração.',
    specs: buildSpecs(seed.at ?? {}, seed.b),
    reviews: buildReviews(id, rating, rnd),
    questions: QUESTION_TEMPLATES.slice(0, 2 + Math.floor(rnd() * 3)),
    attributes: { Marca: seed.b, Preço: seed.p, Avaliação: rating, ...(seed.at ?? {}) },
    releasedAt,
    dealEndsAt: isDeal ? new Date(Date.now() + (2 + (index % 9)) * 3600000 + (index % 60) * 60000).toISOString() : undefined,
  } satisfies Product;
});

/* Sugestões de "compre junto": acessório barato da mesma categoria. */
for (const product of products) {
  if (product.price < 400) continue;
  const mates = products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug && p.price < product.price * 0.25)
    .slice(0, 2)
    .map((p) => p.id);
  if (mates.length) product.bundleWith = mates;
}

/* Índices ------------------------------------------------------------- */
export const productById = new Map(products.map((p) => [p.id, p]));
export const productBySlug = new Map(products.map((p) => [p.slug, p]));

for (const category of categories) {
  category.productCount = products.filter((p) => p.categorySlug === category.slug).length;
}

export const productsByCategory = (slug: string) => products.filter((p) => p.categorySlug === slug);
export const productsBySubcategory = (slug: string) => products.filter((p) => p.subcategorySlug === slug);

export const dealsOfTheDay = products
  .filter((p) => p.oldPrice && p.oldPrice > p.price)
  .sort((a, b) => (b.oldPrice! - b.price) / b.oldPrice! - (a.oldPrice! - a.price) / a.oldPrice!)
  .slice(0, 18);

export const bestSellers = [...products].sort((a, b) => b.sold - a.sold).slice(0, 18);

export const newArrivals = [...products]
  .sort((a, b) => new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime())
  .slice(0, 18);

export const topRated = [...products].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 18);

export const catalogBrands = Array.from(new Set(products.map((p) => p.brand))).sort();

export const priceRange = {
  min: Math.min(...products.map((p) => p.price)),
  max: Math.max(...products.map((p) => p.price)),
};

/** Produtos relacionados: mesma subcategoria, depois mesma categoria. */
export function relatedProducts(product: Product, limit = 8): Product[] {
  const sameSub = products.filter((p) => p.id !== product.id && p.subcategorySlug === product.subcategorySlug);
  const sameCat = products.filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug && !sameSub.includes(p));
  return [...sameSub, ...sameCat].slice(0, limit);
}
