import type { Address, Order, OrderStatus, User } from '@/types';
import { products } from './products';

/** Conta de demonstração usada quando o cliente entra sem backend configurado. */
export const demoUser: User = {
  id: 'u1',
  name: 'Visitante Demo',
  email: 'cliente@exemplo.com',
  phone: '(11) 99999-9999',
  cpf: '000.000.000-00',
  points: 1250,
  tier: 'Prata',
  referralCode: 'MEGA-DEMO-2026',
  memberSince: new Date(Date.now() - 420 * 86400000).toISOString(),
};

export const demoAddresses: Address[] = [
  {
    id: 'a1', label: 'Casa', recipient: 'Visitante Demo', cep: '01310-100',
    street: 'Av. Paulista', number: '1000', complement: 'Apto 52', district: 'Bela Vista',
    city: 'São Paulo', state: 'SP', isDefault: true,
  },
  {
    id: 'a2', label: 'Trabalho', recipient: 'Visitante Demo', cep: '04538-133',
    street: 'Av. Brigadeiro Faria Lima', number: '3477', district: 'Itaim Bibi',
    city: 'São Paulo', state: 'SP',
  },
];

const STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'aguardando', label: 'Pedido realizado' },
  { status: 'pago', label: 'Pagamento aprovado' },
  { status: 'preparando', label: 'Preparando o envio' },
  { status: 'enviado', label: 'Pedido enviado' },
  { status: 'transporte', label: 'Em transporte' },
  { status: 'entregue', label: 'Entregue' },
];

export function trackingFor(status: OrderStatus, createdAt: string) {
  const reached = STEPS.findIndex((s) => s.status === status);
  const base = new Date(createdAt).getTime();
  return STEPS.map((step, i) => ({
    status: step.status,
    label: step.label,
    at: i <= reached ? new Date(base + i * 26 * 3600000).toISOString() : null,
    note:
      i === 3 ? 'Objeto postado no centro de distribuição de São Paulo/SP'
      : i === 4 ? 'Em rota para a unidade de destino'
      : undefined,
  }));
}

function makeOrder(
  index: number,
  status: OrderStatus,
  daysAgo: number,
  picks: number[],
  payment: Order['payment'],
): Order {
  const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString();
  const items = picks.map((i) => {
    const p = products[i % products.length];
    return { productId: p.id, name: p.name, art: p.art, palette: p.variants[0]?.palette, qty: 1, price: p.price };
  });
  const subtotal = items.reduce((acc, i) => acc + i.price * i.qty, 0);
  const discount = Math.round(subtotal * 0.05 * 100) / 100;
  const shipping = subtotal > 199 ? 0 : 19.9;
  return {
    id: `o${index}`,
    code: `MG-${String(184320 + index * 7).padStart(6, '0')}`,
    createdAt,
    status,
    items,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
    payment,
    address: 'Av. Paulista, 1000 — Apto 52, Bela Vista, São Paulo/SP',
    tracking: trackingFor(status, createdAt),
    estimatedDelivery: new Date(new Date(createdAt).getTime() + 6 * 86400000).toISOString(),
  };
}

export const demoOrders: Order[] = [
  makeOrder(1, 'transporte', 3, [0, 12], 'pix'),
  makeOrder(2, 'entregue', 21, [24], 'cartao'),
  makeOrder(3, 'preparando', 1, [7, 40, 61], 'cartao'),
  makeOrder(4, 'entregue', 58, [33, 9], 'boleto'),
  makeOrder(5, 'cancelado', 74, [51], 'pix'),
];
