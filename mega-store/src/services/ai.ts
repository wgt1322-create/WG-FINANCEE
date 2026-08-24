import type { Product } from '@/types';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { normalize } from '@/lib/utils';
import { backend, integrations, postJSON } from './config';

export type AiIntent = 'buscar-produto' | 'comparar' | 'pedido' | 'entrega' | 'pagamento' | 'troca' | 'politica' | 'humano' | 'saudacao' | 'desconhecido';

export interface AiAnswer {
  text: string;
  intent: AiIntent;
  products: Product[];
  suggestions: string[];
  /** true quando a resposta veio de um endpoint de IA real, false quando do motor local. */
  remote: boolean;
  needsHuman?: boolean;
}

/* ── Motor local: interpreta a frase e consulta o catálogo ────────────── */

const BUDGET = /(?:at[eé]|m[aá]ximo de|no m[aá]ximo|abaixo de|menos de)\s*r?\$?\s*([\d.]+)(?:\s*(mil|k))?/i;
const NEEDS: Array<{ test: RegExp; cats: string[]; attr?: [string, RegExp]; label: string }> = [
  { test: /jog(o|ar|os)|gamer|game/i, cats: ['games', 'celulares', 'informatica'], label: 'jogos' },
  { test: /estud(o|ar|os)|faculdade|escola|aula/i, cats: ['informatica', 'livros-e-papelaria'], label: 'estudos' },
  { test: /trabalh(o|ar)|home ?office|escrit[oó]rio/i, cats: ['informatica', 'casa-e-decoracao'], label: 'trabalho' },
  { test: /foto|c[aâ]mera|fotografi/i, cats: ['eletronicos', 'celulares'], attr: ['Câmera', /.+/], label: 'fotografia' },
  { test: /presente|namorad|m[aã]e|pai|anivers[aá]rio/i, cats: ['beleza-e-saude', 'moda-e-acessorios', 'eletronicos'], label: 'presente' },
  { test: /corr(er|ida)|treino|academia|fitness/i, cats: ['esportes-e-lazer'], label: 'esporte' },
  { test: /cozinh|casa|sala|quarto|decora/i, cats: ['casa-e-decoracao'], label: 'casa' },
  { test: /bebê|beb[eê]|crian[çc]a|infantil/i, cats: ['bebes-e-infantil'], label: 'infantil' },
  { test: /m[uú]sica|som|[aá]udio|fone/i, cats: ['eletronicos'], label: 'áudio' },
];

function parseBudget(text: string): number | null {
  const m = text.match(BUDGET);
  if (!m) return null;
  const raw = Number(m[1].replace(/\./g, '').replace(',', '.'));
  if (Number.isNaN(raw)) return null;
  return m[2] ? raw * 1000 : raw;
}

function scoreProduct(product: Product, tokens: string[], cats: string[], budget: number | null): number {
  let score = 0;
  const haystack = normalize(`${product.name} ${product.brand} ${product.categorySlug} ${product.subcategorySlug} ${product.highlights.join(' ')}`);
  for (const token of tokens) if (token.length > 2 && haystack.includes(token)) score += 6;
  if (cats.includes(product.categorySlug)) score += 8;
  if (budget) {
    if (product.price <= budget) score += 10 + Math.round((product.price / budget) * 6); // prioriza usar bem o orçamento
    else score -= 40;
  }
  score += product.rating * 2;
  score += Math.min(product.sold / 600, 5);
  return score;
}

export function localAnswer(question: string): AiAnswer {
  const text = normalize(question);
  const tokens = text.split(/\s+/);
  const budget = parseBudget(question);

  const intent: AiIntent =
    /^(oi|ol[aá]|bom dia|boa tarde|boa noite|hey)\b/.test(text) ? 'saudacao'
    : /atendente|humano|pessoa|especialista/.test(text) ? 'humano'
    : /rastre|meu pedido|onde est[aá]|c[oó]digo do pedido/.test(text) ? 'pedido'
    : /entrega|frete|prazo|chega/.test(text) ? 'entrega'
    : /pagamento|pix|cart[aã]o|boleto|parcel/.test(text) ? 'pagamento'
    : /troca|devolu|arrepend|garantia/.test(text) ? 'troca'
    : /privacidade|dados|lgpd|termos|pol[ií]tica/.test(text) ? 'politica'
    : /compar|melhor c[aâ]mera|qual (dos|desses)|diferen[çc]a entre/.test(text) ? 'comparar'
    : 'buscar-produto';

  if (intent === 'saudacao') {
    return {
      intent, remote: false, products: [],
      text: 'Olá! 👋 Sou o assistente da Mega Store. Posso ajudar a encontrar um produto, acompanhar um pedido ou tirar dúvidas sobre entrega, pagamento e trocas.',
      suggestions: ['Quero um celular bom para jogos até R$ 2.000', 'Rastrear meu pedido', 'Formas de pagamento'],
    };
  }
  if (intent === 'humano') {
    return {
      intent, remote: false, products: [], needsHuman: true,
      text: 'Claro. Vou te encaminhar para um especialista humano.',
      suggestions: [],
    };
  }
  if (intent === 'entrega') {
    return {
      intent, remote: false, products: [],
      text: 'A entrega é para todo o Brasil. Compras acima de R$ 199 têm frete grátis na modalidade padrão (3 a 6 dias úteis). Há também entrega expressa (1 a 2 dias úteis) e retirada na loja, pronta em cerca de 3 horas. O prazo exato aparece na página do produto depois que você informa o CEP.',
      suggestions: ['Rastrear meu pedido', 'Quero ver as ofertas do dia'],
    };
  }
  if (intent === 'pagamento') {
    return {
      intent, remote: false, products: [],
      text: 'Aceitamos Pix (5% de desconto à vista), cartão de crédito em até 12x sem juros, boleto bancário e carteiras digitais. O Pix costuma ser confirmado em segundos; o boleto compensa em até 2 dias úteis.',
      suggestions: ['Como funciona o parcelamento?', 'Quero ver as ofertas do dia'],
    };
  }
  if (intent === 'troca') {
    return {
      intent, remote: false, products: [],
      text: 'Você tem 7 dias corridos para desistir da compra e 30 dias em caso de defeito. A coleta é agendada em Minha conta → Pedidos e o frete de devolução é por nossa conta. O estorno sai em até 2 dias úteis no Pix.',
      suggestions: ['Abrir uma troca', 'Falar com um atendente'],
    };
  }
  if (intent === 'pedido') {
    return {
      intent, remote: false, products: [],
      text: 'Para acompanhar seu pedido, informe o código (formato MG-000000) na página de rastreamento ou acesse Minha conta → Pedidos. A linha do tempo mostra cada etapa até a entrega.',
      suggestions: ['Ir para o rastreamento', 'Falar com um atendente'],
    };
  }
  if (intent === 'politica') {
    return {
      intent, remote: false, products: [],
      text: 'Não vendemos dados pessoais. Compartilhamos apenas o necessário com transportadora e meio de pagamento, e você pode solicitar exclusão da conta a qualquer momento em Minha conta → Segurança, conforme a LGPD.',
      suggestions: ['Ver política de privacidade', 'Ver termos de uso'],
    };
  }

  const need = NEEDS.find((n) => n.test.test(question));
  const cats = need?.cats ?? categories.filter((c) => tokens.includes(normalize(c.name).split(' ')[0])).map((c) => c.slug);
  const ranked = [...products]
    .map((p) => ({ p, s: scoreProduct(p, tokens, cats, budget) }))
    .filter((x) => x.s > 8)
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .map((x) => x.p);

  if (!ranked.length) {
    return {
      intent: 'desconhecido', remote: false, products: [], needsHuman: true,
      text: 'Não consegui encontrar essa informação. Posso encaminhar você para um atendente.',
      suggestions: ['Falar com um atendente', 'Ver ofertas do dia'],
    };
  }

  const budgetPart = budget ? ` dentro do seu orçamento de até R$ ${budget.toLocaleString('pt-BR')}` : '';
  const needPart = need ? ` para ${need.label}` : '';
  return {
    intent, remote: false, products: ranked,
    text: `Separei ${ranked.length} ${ranked.length === 1 ? 'opção' : 'opções'}${needPart}${budgetPart}. A primeira é a que melhor equilibra preço e avaliação no catálogo.`,
    suggestions: ['Comparar essas opções', 'Tem algo mais barato?', 'Falar com um atendente'],
  };
}

/* ── Ponte com uma IA real (quando VITE_AI_ENDPOINT estiver configurado) ── */

export async function askAi(question: string, history: Array<{ role: 'user' | 'assistant'; content: string }> = [], signal?: AbortSignal): Promise<AiAnswer> {
  if (!integrations.ai) return localAnswer(question);
  try {
    const data = await postJSON<{ text: string; productIds?: string[]; suggestions?: string[] }>(
      backend.aiEndpoint,
      { question, history, catalogVersion: 1 },
      signal,
    );
    return {
      text: data.text,
      intent: 'buscar-produto',
      products: (data.productIds ?? []).map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[],
      suggestions: data.suggestions ?? [],
      remote: true,
    };
  } catch {
    const fallback = localAnswer(question);
    return { ...fallback, text: `${fallback.text}\n\n(O serviço de IA remoto não respondeu; usei a busca local do catálogo.)` };
  }
}
