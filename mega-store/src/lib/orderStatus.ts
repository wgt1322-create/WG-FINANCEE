import type { OrderStatus } from '@/types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  aguardando: 'Aguardando pagamento',
  pago: 'Pagamento aprovado',
  preparando: 'Preparando envio',
  enviado: 'Enviado',
  transporte: 'Em transporte',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export const STATUS_TONE: Record<OrderStatus, 'success' | 'warning' | 'brand' | 'neutral'> = {
  aguardando: 'warning', pago: 'brand', preparando: 'brand', enviado: 'brand',
  transporte: 'brand', entregue: 'success', cancelado: 'neutral',
};
