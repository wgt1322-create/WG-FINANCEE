import type { Coupon, ShippingOption } from '@/types';

export const SITE = {
  name: 'Mega Store',
  tagline: 'Tecnologia, casa e moda com entrega rápida',
  url: 'https://mega-store.example',
  freeShippingFrom: 199,
  pixDiscount: 0.05,
  maxInstallments: 12,
  supportHours: 'Atendimento 24h por dia, 7 dias por semana',
  phone: '0800 000 0000',
  email: 'atendimento@mega-store.example',
  cnpj: '00.000.000/0001-00',
};

export const promoMessages = [
  { icon: 'Truck', text: 'Frete grátis', strong: 'para todo o Brasil', to: '/ofertas' },
  { icon: 'Percent', text: '10% OFF na primeira compra', strong: 'Cupom: PRIMEIRA10', to: '/ofertas' },
  { icon: 'CreditCard', text: 'Parcele em até 12x', strong: 'sem juros', to: '/faq' },
  { icon: 'ShieldCheck', text: 'Compra 100% segura', strong: 'seus dados protegidos', to: '/politica-de-privacidade' },
];

export const benefits = [
  { icon: 'Truck', title: 'FRETE GRÁTIS', text: `Acima de R$ ${SITE.freeShippingFrom}` },
  { icon: 'CreditCard', title: 'PARCELE EM ATÉ 12X', text: 'No cartão de crédito' },
  { icon: 'Percent', title: '5% OFF NO PIX', text: 'Desconto exclusivo' },
  { icon: 'ShieldCheck', title: 'COMPRA SEGURA', text: 'Seus dados protegidos' },
  { icon: 'RefreshCw', title: 'TROCA FÁCIL', text: 'Até 7 dias para trocar' },
  { icon: 'Headphones', title: 'ATENDIMENTO 24H', text: 'Suporte dedicado' },
];

export const heroBenefits = [
  { icon: 'Truck', title: 'Entrega rápida', text: 'Para todo o Brasil' },
  { icon: 'CreditCard', title: 'Parcele em até 12x', text: 'No cartão de crédito' },
  { icon: 'ShieldCheck', title: 'Pagamento seguro', text: 'Ambiente 100% seguro' },
  { icon: 'Percent', title: '5% OFF no Pix', text: 'Desconto exclusivo' },
  { icon: 'RefreshCw', title: 'Troca fácil', text: 'Até 7 dias para trocar' },
  { icon: 'Headphones', title: 'Atendimento 24h', text: 'Suporte dedicado' },
];

export const coupons: Coupon[] = [
  { code: 'PRIMEIRA10', label: '10% OFF', description: '10% de desconto na primeira compra', type: 'percent', value: 10, firstPurchaseOnly: true },
  { code: 'BEMVINDO10', label: '10% OFF', description: 'Cupom de boas-vindas para novos clientes', type: 'percent', value: 10 },
  { code: 'MEGA50', label: 'R$ 50 OFF', description: 'R$ 50 de desconto em compras acima de R$ 500', type: 'fixed', value: 50, minSubtotal: 500 },
  { code: 'FRETEGRATIS', label: 'Frete grátis', description: 'Frete grátis em qualquer valor', type: 'shipping', value: 0 },
  { code: 'TECH15', label: '15% OFF', description: '15% OFF em informática acima de R$ 1.000', type: 'percent', value: 15, minSubtotal: 1000 },
];

export const shippingOptions: ShippingOption[] = [
  { id: 'expressa', label: 'Entrega expressa', eta: '1 a 2 dias úteis', price: 34.9, note: 'Prioridade na separação' },
  { id: 'padrao', label: 'Entrega padrão', eta: '3 a 6 dias úteis', price: 19.9 },
  { id: 'economica', label: 'Entrega econômica', eta: '7 a 12 dias úteis', price: 9.9, note: 'Melhor preço' },
  { id: 'retirada', label: 'Retirar na loja', eta: 'Pronto em 3 horas', price: 0, note: 'Av. Central, 1000 — São Paulo/SP' },
];

export const paymentMethods = [
  { id: 'pix', label: 'Pix', note: '5% de desconto à vista' },
  { id: 'cartao', label: 'Cartão de crédito', note: 'Até 12x sem juros' },
  { id: 'boleto', label: 'Boleto bancário', note: 'Compensa em até 2 dias úteis' },
  { id: 'carteira', label: 'Carteira digital', note: 'Pague com o saldo da carteira' },
] as const;

export const loyaltyRules = [
  { icon: 'ShoppingBag', title: 'Comprar', points: '1 ponto a cada R$ 1', detail: 'Creditado após a entrega' },
  { icon: 'Star', title: 'Avaliar um produto', points: '+50 pontos', detail: 'Uma avaliação por pedido' },
  { icon: 'Users', title: 'Indicar um amigo', points: '+200 pontos', detail: 'Quando a primeira compra é concluída' },
  { icon: 'UserPlus', title: 'Criar a conta', points: '+100 pontos', detail: 'Uma vez por cliente' },
  { icon: 'Cake', title: 'Aniversário', points: '+300 pontos', detail: 'Todo ano, no seu mês' },
];

export const tiers = [
  { name: 'Bronze', from: 0, perks: ['Frete grátis acima de R$ 199', 'Cupons mensais'] },
  { name: 'Prata', from: 1000, perks: ['Frete grátis acima de R$ 99', 'Pré-venda antecipada'] },
  { name: 'Ouro', from: 3000, perks: ['Frete grátis sempre', 'Atendimento prioritário'] },
  { name: 'Diamante', from: 8000, perks: ['Frete grátis sempre', 'Consultor exclusivo', 'Devolução estendida'] },
];

export const faq = [
  {
    group: 'Pedidos',
    items: [
      { q: 'Como acompanho meu pedido?', a: 'Acesse Minha conta → Pedidos, ou a página de rastreamento, e informe o código do pedido. A linha do tempo mostra cada etapa até a entrega.' },
      { q: 'Posso alterar o endereço depois de comprar?', a: 'Sim, enquanto o pedido estiver com status "Preparando". Depois disso é preciso falar com o atendimento.' },
      { q: 'Posso cancelar um pedido?', a: 'Sim. Pedidos ainda não enviados podem ser cancelados direto na sua conta, com estorno integral.' },
    ],
  },
  {
    group: 'Pagamento',
    items: [
      { q: 'Quais formas de pagamento vocês aceitam?', a: 'Pix (com 5% de desconto), cartão de crédito em até 12x sem juros, boleto bancário e carteiras digitais.' },
      { q: 'O parcelamento tem juros?', a: 'Não. Em até 12x no cartão de crédito o parcelamento é sem juros.' },
      { q: 'Quando o Pix é confirmado?', a: 'Normalmente em poucos segundos. Assim que o pagamento é aprovado o pedido entra em separação.' },
    ],
  },
  {
    group: 'Entrega',
    items: [
      { q: 'Qual o prazo de entrega?', a: 'Depende do CEP e da modalidade escolhida. O prazo exato aparece na página do produto e no checkout.' },
      { q: 'Como funciona o frete grátis?', a: `Compras acima de R$ ${SITE.freeShippingFrom} têm frete grátis na modalidade padrão para todo o Brasil.` },
      { q: 'Posso retirar na loja?', a: 'Sim. Escolha "Retirar na loja" no checkout e o pedido fica pronto em cerca de 3 horas.' },
    ],
  },
  {
    group: 'Trocas e devoluções',
    items: [
      { q: 'Qual o prazo para devolver?', a: 'Você tem 7 dias corridos após o recebimento para desistir da compra, e 30 dias em caso de defeito.' },
      { q: 'A devolução tem custo?', a: 'Não. A coleta é agendada pela sua conta e o frete de devolução é por nossa conta.' },
      { q: 'Quando recebo o estorno?', a: 'Após a conferência do produto: até 2 dias úteis no Pix e até 2 faturas no cartão, conforme o banco.' },
    ],
  },
  {
    group: 'Conta e privacidade',
    items: [
      { q: 'Como excluo minha conta?', a: 'Em Minha conta → Segurança você encontra a opção de exclusão. Os dados são removidos conforme a LGPD.' },
      { q: 'Vocês compartilham meus dados?', a: 'Não vendemos dados pessoais. Compartilhamos apenas o necessário com transportadora e meio de pagamento.' },
    ],
  },
];
