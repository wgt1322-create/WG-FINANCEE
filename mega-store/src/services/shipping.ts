import type { ShippingOption } from '@/types';
import { shippingOptions } from '@/data/site';
import { backend, integrations, postJSON } from './config';

export interface ShippingQuote {
  cep: string;
  options: ShippingOption[];
  /** false = estimativa local por faixa de CEP; true = cotação real da transportadora. */
  remote: boolean;
}

const REGION_FACTOR: Array<{ max: number; factor: number; extraDays: number; label: string }> = [
  { max: 19999, factor: 1, extraDays: 0, label: 'São Paulo' },
  { max: 28999, factor: 1.1, extraDays: 1, label: 'Rio de Janeiro / Espírito Santo' },
  { max: 39999, factor: 1.15, extraDays: 1, label: 'Minas Gerais' },
  { max: 49999, factor: 1.35, extraDays: 3, label: 'Bahia / Sergipe' },
  { max: 65999, factor: 1.4, extraDays: 4, label: 'Nordeste' },
  { max: 69999, factor: 1.55, extraDays: 6, label: 'Norte' },
  { max: 79999, factor: 1.2, extraDays: 2, label: 'Centro-Oeste' },
  { max: 99999999, factor: 1.25, extraDays: 2, label: 'Sul' },
];

/**
 * Cotação de frete. Com VITE_SHIPPING_ENDPOINT configurado consulta a
 * transportadora; sem ele devolve uma ESTIMATIVA local por faixa de CEP,
 * sempre marcada como estimativa na interface.
 */
export async function quoteShipping(cepRaw: string, subtotal: number, signal?: AbortSignal): Promise<ShippingQuote> {
  const cep = cepRaw.replace(/\D/g, '');
  if (cep.length !== 8) throw new Error('CEP inválido');

  if (integrations.shipping) {
    const data = await postJSON<{ options: ShippingOption[] }>(backend.shippingEndpoint, { cep, subtotal }, signal);
    return { cep, options: data.options, remote: true };
  }

  const prefix = Number(cep.slice(0, 5));
  const region = REGION_FACTOR.find((r) => prefix <= r.max) ?? REGION_FACTOR[REGION_FACTOR.length - 1];
  const free = subtotal >= 199;

  const options = shippingOptions.map((o) => {
    if (o.id === 'retirada') return o;
    const price = o.id === 'padrao' && free ? 0 : Math.round(o.price * region.factor * 100) / 100;
    const [minDays, maxDays] = o.eta.match(/\d+/g)!.map(Number);
    return {
      ...o,
      price,
      eta: `${minDays + region.extraDays} a ${maxDays + region.extraDays} dias úteis`,
      note: o.id === 'padrao' && free ? 'Frete grátis nesta compra' : o.note,
    };
  });

  return { cep, options, remote: false };
}

export const cepRegionLabel = (cep: string) => {
  const prefix = Number(cep.replace(/\D/g, '').slice(0, 5));
  return (REGION_FACTOR.find((r) => prefix <= r.max) ?? REGION_FACTOR[0]).label;
};
