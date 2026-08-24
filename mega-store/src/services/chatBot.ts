import type { ChatMessage } from '@/components/chat/types';
import { localAnswer } from './ai';
import { uid } from '@/lib/utils';

/** Respostas rápidas iniciais do Mega Assistente. */
export const QUICK_REPLIES = [
  { icon: '🛍️', label: 'Encontrar produto' },
  { icon: '📦', label: 'Rastrear pedido' },
  { icon: '💳', label: 'Pagamento' },
  { icon: '🚚', label: 'Entrega' },
  { icon: '🔄', label: 'Trocas e devoluções' },
  { icon: '👨‍💻', label: 'Falar com atendente' },
];

export const WELCOME_MESSAGE = 'Olá! 👋 Sou o assistente virtual da Mega Store. Como posso ajudar?';

/** Gera a resposta do bot local para uma mensagem de texto do cliente. */
export function botReply(text: string): ChatMessage {
  const lower = text.toLowerCase();
  if (lower.includes('falar com atendente') || lower.includes('atendente')) {
    return {
      id: uid(), author: 'sistema', at: Date.now(),
      text: 'Conectando você a um especialista...',
    };
  }

  const answer = localAnswer(text);
  return {
    id: uid(),
    author: 'assistente',
    at: Date.now(),
    text: answer.text,
    products: answer.products.map((p) => p.id),
    quickReplies: answer.suggestions,
    status: 'lido',
  };
}
