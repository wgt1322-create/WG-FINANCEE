import type { Category, SubCategory } from '@/types';

type Seed = Omit<Category, 'productCount' | 'children'> & { children: Array<[string, string]> };

const seeds: Seed[] = [
  {
    id: 'c1', slug: 'eletronicos', name: 'Eletrônicos', icon: 'Zap', art: 'headphone', featured: true,
    children: [
      ['fones-de-ouvido', 'Fones de ouvido'], ['caixas-de-som', 'Caixas de som'], ['tvs', 'TVs e Home'],
      ['cameras', 'Câmeras'], ['drones', 'Drones'], ['smart-home', 'Casa inteligente'],
    ],
  },
  {
    id: 'c2', slug: 'celulares', name: 'Celulares & Smartphones', icon: 'Smartphone', art: 'phone', featured: true,
    children: [
      ['smartphones', 'Smartphones'], ['tablets', 'Tablets'], ['smartwatches', 'Smartwatches'],
      ['capas-e-pelicula', 'Capas e películas'], ['carregadores', 'Carregadores'], ['fones-bluetooth', 'Fones Bluetooth'],
    ],
  },
  {
    id: 'c3', slug: 'informatica', name: 'Informática', icon: 'Laptop', art: 'laptop', featured: true,
    children: [
      ['notebooks', 'Notebooks'], ['computadores', 'Computadores'], ['monitores', 'Monitores'],
      ['teclados', 'Teclados'], ['mouses', 'Mouses'], ['armazenamento', 'Armazenamento'],
    ],
  },
  {
    id: 'c4', slug: 'casa-e-decoracao', name: 'Casa & Decoração', icon: 'Sofa', art: 'sofa', featured: true,
    children: [
      ['moveis', 'Móveis'], ['decoracao', 'Decoração'], ['cozinha', 'Cozinha'],
      ['eletrodomesticos', 'Eletrodomésticos'], ['iluminacao', 'Iluminação'], ['organizacao', 'Organização'],
    ],
  },
  {
    id: 'c5', slug: 'moda-e-acessorios', name: 'Moda & Acessórios', icon: 'Shirt', art: 'jacket', featured: true,
    children: [
      ['masculino', 'Masculino'], ['feminino', 'Feminino'], ['calcados', 'Calçados'],
      ['bolsas', 'Bolsas e mochilas'], ['relogios', 'Relógios'], ['oculos', 'Óculos'],
    ],
  },
  {
    id: 'c6', slug: 'beleza-e-saude', name: 'Beleza & Saúde', icon: 'Sparkles', art: 'perfume', featured: true,
    children: [
      ['perfumaria', 'Perfumaria'], ['skincare', 'Skincare'], ['cabelos', 'Cabelos'],
      ['maquiagem', 'Maquiagem'], ['suplementos', 'Suplementos'], ['cuidado-pessoal', 'Cuidado pessoal'],
    ],
  },
  {
    id: 'c7', slug: 'games', name: 'Games', icon: 'Gamepad2', art: 'console', featured: true,
    children: [
      ['consoles', 'Consoles'], ['jogos', 'Jogos'], ['controles', 'Controles'],
      ['cadeiras-gamer', 'Cadeiras gamer'], ['headsets', 'Headsets'], ['acessorios-games', 'Acessórios'],
    ],
  },
  {
    id: 'c8', slug: 'esportes-e-lazer', name: 'Esportes & Lazer', icon: 'Dumbbell', art: 'sneaker',
    children: [
      ['corrida', 'Corrida'], ['musculacao', 'Musculação'], ['ciclismo', 'Ciclismo'],
      ['camping', 'Camping'], ['suplementacao', 'Suplementação'], ['tenis-esportivos', 'Tênis esportivos'],
    ],
  },
  {
    id: 'c9', slug: 'automotivo', name: 'Automotivo', icon: 'Car', art: 'helmet',
    children: [
      ['som-automotivo', 'Som automotivo'], ['acessorios-auto', 'Acessórios'], ['ferramentas', 'Ferramentas'],
      ['capacetes', 'Capacetes'], ['pneus', 'Pneus'], ['limpeza-auto', 'Limpeza automotiva'],
    ],
  },
  {
    id: 'c10', slug: 'bebes-e-infantil', name: 'Bebês & Infantil', icon: 'Baby', art: 'toy',
    children: [
      ['brinquedos', 'Brinquedos'], ['carrinhos', 'Carrinhos'], ['quarto-do-bebe', 'Quarto do bebê'],
      ['higiene-infantil', 'Higiene'], ['alimentacao-infantil', 'Alimentação'], ['roupas-infantis', 'Roupas'],
    ],
  },
  {
    id: 'c11', slug: 'alimentos-e-bebidas', name: 'Alimentos & Bebidas', icon: 'Coffee', art: 'coffee',
    children: [
      ['cafes', 'Cafés'], ['mercearia', 'Mercearia'], ['bebidas', 'Bebidas'],
      ['saudaveis', 'Saudáveis'], ['doces', 'Doces'], ['utensilios', 'Utensílios'],
    ],
  },
  {
    id: 'c12', slug: 'livros-e-papelaria', name: 'Livros & Papelaria', icon: 'BookOpen', art: 'ereader',
    children: [
      ['e-readers', 'E-readers'], ['livros', 'Livros'], ['papelaria', 'Papelaria'],
      ['escritorio', 'Escritório'], ['mochilas-escolares', 'Mochilas'], ['arte', 'Arte'],
    ],
  },
];

export const subcategories: SubCategory[] = seeds.flatMap((s) =>
  s.children.map(([slug, name]) => ({ slug, name, categorySlug: s.slug })),
);

/** Preenchido em data/products.ts com a contagem real do catálogo. */
export const categories: Category[] = seeds.map((s) => ({
  ...s,
  productCount: 0,
  children: s.children.map(([slug, name]) => ({ slug, name, categorySlug: s.slug })),
}));

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
export const subcategoryBySlug = new Map(subcategories.map((s) => [s.slug, s]));

export const brands = [
  'Apple', 'Samsung', 'Motorola', 'Xiaomi', 'ASUS', 'Dell', 'Lenovo', 'LG', 'Sony',
  'JBL', 'Philips', 'Nike', 'Adidas', 'Electrolux', 'Brastemp', 'Logitech', 'HyperX',
  'Kindle', 'Nintendo', 'Mondial', 'Natura', 'Oral-B',
];
