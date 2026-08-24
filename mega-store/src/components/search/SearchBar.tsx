import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Clock, Search, Sparkles, Tag, TrendingUp, X } from 'lucide-react';
import { categories } from '@/data/categories';
import { popularSearches, suggest, type Suggestion } from '@/services/search';
import { useRecentSearches, useStore } from '@/state/store';
import { brl } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ProductMedia } from '@/components/product/ProductMedia';
import { track } from '@/services/analytics';

const KIND_ICON = { produto: Search, categoria: Tag, marca: Tag, termo: TrendingUp, recente: Clock };

export function SearchBar({ compact }: { compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('todas');
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const navigate = useNavigate();
  const { recent, push } = useRecentSearches();
  const { setUi } = useStore();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo<Suggestion[]>(() => suggest(query, recent), [query, recent]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Atalho "/" foca a busca, como nas grandes lojas
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(target.tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submit = (value = query) => {
    const q = value.trim();
    if (!q) return;
    push(q);
    setOpen(false);
    inputRef.current?.blur();
    const scopeParam = scope !== 'todas' ? `&cat=${scope}` : '';
    navigate(`/busca?q=${encodeURIComponent(q)}${scopeParam}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, suggestions.length - 1)); setOpen(true); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, -1)); }
    else if (e.key === 'Escape') { setOpen(false); setCursor(-1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = suggestions[cursor];
      if (picked) { push(picked.label); setOpen(false); navigate(picked.to); }
      else submit();
    }
  };

  const products = suggestions.filter((s) => s.kind === 'produto');
  const others = suggestions.filter((s) => s.kind !== 'produto');

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        className={cn(
          'flex items-center gap-1 rounded-xl border bg-ink-900 pl-3 transition-all',
          open ? 'border-brand-500 shadow-[0_0_0_3px_rgba(124,58,237,.16)]' : 'border-line hover:border-[#2d2d3d]',
        )}
      >
        <Search size={15} className="shrink-0 text-dim" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          aria-label="Buscar produtos"
          placeholder="Buscar produtos, marcas e muito mais…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setCursor(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-10 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#5b5b6b] [&::-webkit-search-cancel-button]:hidden"
        />

        {query && (
          <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus(); }} className="btn btn-ghost size-7 rounded-md p-0" aria-label="Limpar busca">
            <X size={13} />
          </button>
        )}

        <button
          type="button"
          onClick={() => setUi({ imageSearchOpen: true })}
          className="btn btn-ghost size-8 rounded-lg p-0 text-mute"
          aria-label="Buscar por imagem"
          title="Buscar por imagem"
        >
          <Camera size={15} />
        </button>
        <button
          type="button"
          onClick={() => setUi({ aiOpen: true })}
          className="btn btn-ghost size-8 rounded-lg p-0 text-brand-400"
          aria-label="Comprar com IA"
          title="Comprar com IA"
        >
          <Sparkles size={15} />
        </button>

        {!compact && (
          <>
            <span className="h-5 w-px bg-line" aria-hidden="true" />
            <label className="sr-only" htmlFor="search-scope">Categoria da busca</label>
            <select
              id="search-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="hidden h-10 max-w-[160px] cursor-pointer bg-transparent px-2 text-[12px] text-mute outline-none lg:block"
            >
              <option value="todas">Todas as categorias</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </>
        )}

        <button type="button" onClick={() => submit()} className="btn btn-primary m-1 h-8 rounded-lg px-3.5" aria-label="Buscar">
          <Search size={15} />
        </button>
      </div>

      {open && (suggestions.length > 0 || !query) && (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-panel/98 p-2 shadow-pop backdrop-blur-xl anim-fade-up"
        >
          {!query && (
            <>
              {recent.length > 0 && (
                <Group title="Pesquisas recentes">
                  {recent.slice(0, 5).map((term) => (
                    <Row key={term} icon={<Clock size={13} />} onClick={() => submit(term)}>{term}</Row>
                  ))}
                </Group>
              )}
              <Group title="Mais buscados">
                {popularSearches.slice(0, 6).map((term) => (
                  <Row key={term} icon={<TrendingUp size={13} className="text-brand-400" />} onClick={() => submit(term)}>{term}</Row>
                ))}
              </Group>
            </>
          )}

          {others.length > 0 && (
            <Group title="Sugestões">
              {others.map((s, i) => {
                const Ico = KIND_ICON[s.kind];
                return (
                  <Row
                    key={`${s.kind}-${s.label}`}
                    icon={<Ico size={13} />}
                    active={cursor === suggestions.indexOf(s)}
                    meta={s.meta}
                    onClick={() => { push(s.label); setOpen(false); navigate(s.to); }}
                  >
                    {s.label}
                    <span className="ml-1 text-[10px] uppercase tracking-wide text-dim">{s.kind}</span>
                    {i < 0 && null}
                  </Row>
                );
              })}
            </Group>
          )}

          {products.length > 0 && (
            <Group title="Produtos">
              {products.map((s) => (
                <button
                  key={s.product!.id}
                  role="option"
                  aria-selected={cursor === suggestions.indexOf(s)}
                  onClick={() => { push(s.product!.name); setOpen(false); track({ type: 'search', query, results: products.length }); navigate(s.to); }}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition',
                    cursor === suggestions.indexOf(s) ? 'bg-brand-600/15' : 'hover:bg-panel-3',
                  )}
                >
                  <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md bg-ink-900">
                    <ProductMedia product={s.product!} className="size-full object-contain p-1" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px]">{s.product!.name}</span>
                    <span className="block text-[11px] text-dim">{s.product!.brand}</span>
                  </span>
                  <span className="shrink-0 text-[12.5px] font-bold">{brl(s.product!.price)}</span>
                </button>
              ))}
            </Group>
          )}

          {query && (
            <button
              onClick={() => submit()}
              className="mt-1 w-full rounded-lg border border-line bg-ink-900 px-3 py-2 text-[12.5px] font-semibold text-brand-300 transition hover:border-brand-600/60"
            >
              Ver todos os resultados para “{query}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-1.5 last:mb-0">
      <p className="px-2 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-dim">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function Row({
  icon, children, onClick, active, meta,
}: { icon: React.ReactNode; children: React.ReactNode; onClick: () => void; active?: boolean; meta?: string }) {
  return (
    <button
      role="option"
      aria-selected={Boolean(active)}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition',
        active ? 'bg-brand-600/15 text-fg' : 'text-mute hover:bg-panel-3 hover:text-fg',
      )}
    >
      <span className="shrink-0 text-dim">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {meta && <span className="shrink-0 text-[10.5px] text-dim">{meta}</span>}
    </button>
  );
}
