import { Star } from 'lucide-react';
import type { Filters } from '@/hooks/useProductFilters';
import { catalogBrands, priceRange } from '@/data/products';
import { Chip, Switch } from '@/components/ui/primitives';
import { brl } from '@/lib/format';

export function FilterPanel({
  filters, onChange, onReset,
}: { filters: Filters; onChange: (patch: Partial<Filters>) => void; onReset: () => void }) {
  const toggleBrand = (brand: string) =>
    onChange({ brands: filters.brands.includes(brand) ? filters.brands.filter((b) => b !== brand) : [...filters.brands, brand] });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-bold uppercase tracking-wider text-dim">Filtros</p>
        <button onClick={onReset} className="text-[11.5px] text-brand-400 hover:text-brand-300">Limpar tudo</button>
      </div>

      <fieldset>
        <legend className="label">Faixa de preço</legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder={`${Math.floor(priceRange.min)}`}
            value={filters.minPrice ?? ''}
            onChange={(e) => onChange({ minPrice: e.target.value ? Number(e.target.value) : null })}
            className="field h-8 w-full text-[12px]"
            aria-label="Preço mínimo"
          />
          <span className="text-dim">–</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder={`${Math.ceil(priceRange.max)}`}
            value={filters.maxPrice ?? ''}
            onChange={(e) => onChange({ maxPrice: e.target.value ? Number(e.target.value) : null })}
            className="field h-8 w-full text-[12px]"
            aria-label="Preço máximo"
          />
        </div>
        <p className="mt-1 text-[10.5px] text-dim">De {brl(priceRange.min)} até {brl(priceRange.max)}</p>
      </fieldset>

      <fieldset>
        <legend className="label">Avaliação mínima</legend>
        <div className="flex flex-col gap-1">
          {[4.5, 4, 3.5].map((r) => (
            <button
              key={r}
              onClick={() => onChange({ minRating: filters.minRating === r ? null : r })}
              aria-pressed={filters.minRating === r}
              className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-left text-[12px] text-mute transition hover:bg-panel-3 hover:text-fg data-[on=true]:text-brand-300"
              data-on={filters.minRating === r}
            >
              <span className="flex" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={12} className={i < Math.round(r) ? 'fill-star text-star' : 'text-line'} />
                ))}
              </span>
              {r}+ estrelas
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="label">Condições</legend>
        <label className="flex items-center justify-between text-[12.5px]">
          Somente ofertas
          <Switch checked={filters.onSaleOnly} onChange={(v) => onChange({ onSaleOnly: v })} label="Somente ofertas" />
        </label>
        <label className="flex items-center justify-between text-[12.5px]">
          Frete grátis
          <Switch checked={filters.freeShippingOnly} onChange={(v) => onChange({ freeShippingOnly: v })} label="Frete grátis" />
        </label>
        <label className="flex items-center justify-between text-[12.5px]">
          Em estoque
          <Switch checked={filters.inStockOnly} onChange={(v) => onChange({ inStockOnly: v })} label="Em estoque" />
        </label>
      </fieldset>

      <fieldset>
        <legend className="label">Marca</legend>
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
          {catalogBrands.map((b) => (
            <Chip key={b} active={filters.brands.includes(b)} onClick={() => toggleBrand(b)}>{b}</Chip>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
