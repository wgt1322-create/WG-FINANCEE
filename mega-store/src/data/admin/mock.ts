import { seeded } from '@/lib/utils';
import { products } from '@/data/products';
import { demoOrders } from '@/data/account';

/**
 * Dados do painel administrativo. Determinísticos (semente fixa) para que o
 * dashboard não "pisque" a cada recarga. Claramente identificados como
 * demonstração — ver <DemoNotice /> nas páginas do admin.
 */
const rnd = seeded(20260824);

export const revenueByDay = Array.from({ length: 14 }, (_, i) => {
  const day = new Date(Date.now() - (13 - i) * 86400000);
  const base = 14000 + Math.sin(i / 2) * 4000 + rnd() * 6000;
  return {
    label: day.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    revenue: Math.round(base),
    orders: Math.round(base / 210),
  };
});

export const ordersByStatus = [
  { status: 'Entregues', value: 812, tone: '#22c55e' },
  { status: 'Em transporte', value: 214, tone: '#8b5cf6' },
  { status: 'Preparando', value: 138, tone: '#3b82f6' },
  { status: 'Pagos', value: 52, tone: '#f59e0b' },
  { status: 'Cancelados', value: 18, tone: '#ef4444' },
];

export const salesByHour = Array.from({ length: 24 }, (_, h) => ({
  hour: h,
  value: Math.round(20 + Math.max(0, Math.sin(((h - 3) / 24) * Math.PI * 2) * 90 + rnd() * 20)),
}));

export const topCategories = [
  { name: 'Celulares', value: 32 }, { name: 'Eletrônicos', value: 24 }, { name: 'Informática', value: 18 },
  { name: 'Casa', value: 12 }, { name: 'Moda', value: 9 }, { name: 'Outros', value: 5 },
];

export const mostViewed = [...products].sort((a, b) => b.views - a.views).slice(0, 6);
export const mostSold = [...products].sort((a, b) => b.sold - a.sold).slice(0, 6);
export const mostWishlisted = [...products].sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount).slice(0, 6).reverse();
export const lowStock = [...products].filter((p) => p.stock <= 10).sort((a, b) => a.stock - b.stock).slice(0, 8);

export const abandonedCarts = Array.from({ length: 6 }, (_, i) => {
  const p = products[(i * 13) % products.length];
  return {
    id: `cart-${i}`,
    customer: ['Ana P.', 'Bruno S.', 'Carla M.', 'Diego F.', 'Elis R.', 'Fábio T.'][i],
    product: p.name,
    value: p.price,
    abandonedAt: new Date(Date.now() - (i + 1) * 3 * 3600000).toISOString(),
  };
});

export const noResultSearches = ['fone com fio p2 longo', 'geladeira side by side', 'iphone 20', 'notebook gamer 8gb rtx 5090', 'sapato social 44 wide'];

export const kpis = {
  revenueMonth: 249850,
  revenueGrowth: 12.5,
  orders: 1234,
  ordersGrowth: 8.2,
  customers: 892,
  customersGrowth: 15.3,
  conversion: 2.45,
  conversionGrowth: 7.2,
  avgTicket: 202.45,
  cartAbandonmentRate: 68.4,
  recurringCustomerRate: 41.2,
};

export const recentOrdersAdmin = demoOrders.map((o, i) => ({
  ...o,
  customer: ['João Silva', 'Maria Souza', 'Pedro Costa', 'Ana Lima', 'Lucas Alves'][i % 5],
}));

export const staffConversations = [
  { id: 'c1', customer: 'João Silva', last: 'Meu pedido ainda não chegou, pode verificar?', status: 'pendente' as const, unread: 2, at: Date.now() - 6 * 60000 },
  { id: 'c2', customer: 'Maria Souza', last: 'Obrigada pela ajuda! 😊', status: 'encerrada' as const, unread: 0, at: Date.now() - 40 * 60000 },
  { id: 'c3', customer: 'Pedro Costa', last: 'Qual o prazo de entrega para 04538-133?', status: 'pendente' as const, unread: 1, at: Date.now() - 12 * 60000 },
  { id: 'c4', customer: 'Ana Lima', last: 'Consigo trocar o tamanho do tênis?', status: 'ativa' as const, unread: 0, at: Date.now() - 2 * 60000 },
  { id: 'c5', customer: 'Lucas Alves', last: 'Enviei o comprovante do Pix.', status: 'ativa' as const, unread: 3, at: Date.now() - 1 * 60000 },
];

export const marketingBanners = [
  { id: 'b1', title: 'Headset Gamer ROG Delta S', place: 'Home — Hero', status: 'ativo' as const, clicks: 4820 },
  { id: 'b2', title: '10% OFF primeira compra', place: 'Topo do site', status: 'ativo' as const, clicks: 12930 },
  { id: 'b3', title: 'Black Week Antecipada', place: 'Home — Banner secundário', status: 'agendado' as const, clicks: 0 },
  { id: 'b4', title: 'Frete grátis Casa & Decoração', place: 'Categoria', status: 'pausado' as const, clicks: 1240 },
];
