import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Product } from '@/types';
import { useProductFilters, type SortKey } from '@/hooks/useProductFilters';
import { FilterPanel } from './FilterPanel';
import { ProductGrid } from './ProductGrid';
import { Drawer } from '@/components/ui/Drawer';
import { Button, EmptyState } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

const SORT_LABEL: Record<SortKey, string> = {
  relevancia: 'Mais relevantes', 'menor-preco': 'Menor preço', 'maior-preco': 'Maior preço',
  'mais-vendidos': 'Mais vendidos', 'melhor-avaliados': 'Melhor avaliados', novidades: 'Novidades',
};

export function ProductListPage({
  title, subtitle, source, headerExtra, emptyHint,
}: { title: string; subtitle?: string; source: Product[]; headerExtra?: React.ReactNode; emptyHint?: string }) {
  const [params, setParams] = useSearchParams();
  const initialSort = (params.get('ordem') as SortKey) || 'relevancia';
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { filters, setFilters, sort, setSort, filtered, activeCount, reset } = useProductFilters(source, initialSort);

  useEffect(() => {
    const marca = params.get('marca');
    if (marca && !filters.brands.includes(marca)) setFilters((f) => ({ ...f, brands: [marca] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSortChange = (value: SortKey) => {
    setSort(value);
    const next = new URLSearchParams(params);
    next.set('ordem', value);
    setParams(next, { replace: true });
  };

  const filterProps = useMemo(
    () => ({ filters, onChange: (patch: Partial<typeof filters>) => setFilters((f) => ({ ...f, ...patch })), onReset: reset }),
    [filters, setFilters, reset],
  );

  return (
    <div className="mx-auto max-w-[1600px] px-3 py-5 sm:px-4">
      <div className="mb-4">
        <h1 className="text-xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-1 text-[13px] text-mute">{subtitle}</p>}
      </div>
      {headerExtra}

      <div className="mt-4 grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="surface hidden h-fit p-4 lg:block lg:sticky lg:top-[70px]">
          <FilterPanel {...filterProps} />
        </aside>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12.5px] text-mute">{filtered.length} {filtered.length === 1 ? 'produto encontrado' : 'produtos encontrados'}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setMobileFiltersOpen(true)} className="btn btn-outline btn-sm lg:hidden">
                <SlidersHorizontal size={13} /> Filtros {activeCount > 0 && <span className="ml-0.5 rounded-full bg-brand-600 px-1.5 text-[10px]">{activeCount}</span>}
              </button>
              <label htmlFor="sort" className="sr-only">Ordenar por</label>
              <select id="sort" value={sort} onChange={(e) => onSortChange(e.target.value as SortKey)} className="field h-8 w-auto text-[12px]">
                {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => <option key={k} value={k}>{SORT_LABEL[k]}</option>)}
              </select>
            </div>
          </div>

          {activeCount > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {filters.brands.map((b) => (
                <ActiveChip key={b} onRemove={() => setFilters((f) => ({ ...f, brands: f.brands.filter((x) => x !== b) }))}>{b}</ActiveChip>
              ))}
              {filters.onSaleOnly && <ActiveChip onRemove={() => setFilters((f) => ({ ...f, onSaleOnly: false }))}>Ofertas</ActiveChip>}
              {filters.freeShippingOnly && <ActiveChip onRemove={() => setFilters((f) => ({ ...f, freeShippingOnly: false }))}>Frete grátis</ActiveChip>}
              {filters.inStockOnly && <ActiveChip onRemove={() => setFilters((f) => ({ ...f, inStockOnly: false }))}>Em estoque</ActiveChip>}
              {filters.minRating != null && <ActiveChip onRemove={() => setFilters((f) => ({ ...f, minRating: null }))}>{filters.minRating}+ estrelas</ActiveChip>}
            </div>
          )}

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Icon name="Search" size={22} />}
              title="Nenhum produto encontrado"
              description={emptyHint ?? 'Tente ajustar os filtros ou buscar por outro termo.'}
              action={<Button variant="outline" onClick={reset}>Limpar filtros</Button>}
            />
          ) : (
            <ProductGrid products={filtered} showStock />
          )}
        </div>
      </div>

      <Drawer open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filtros" side="left" width="w-[86vw] max-w-[340px]">
        <div className="p-4"><FilterPanel {...filterProps} /></div>
      </Drawer>
    </div>
  );
}

function ActiveChip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <button onClick={onRemove} className="flex items-center gap-1 rounded-full border border-brand-600/40 bg-brand-600/12 px-2.5 py-1 text-[11px] text-brand-200">
      {children} <X size={11} />
    </button>
  );
}
