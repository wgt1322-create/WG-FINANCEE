import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ProductListPage } from '@/components/product/ProductListPage';
import { searchProducts, didYouMean } from '@/services/search';
import { useRecentSearches } from '@/state/store';
import { track } from '@/services/analytics';
import { useEffect } from 'react';

export default function Search() {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const { push } = useRecentSearches();
  const results = useMemo(() => searchProducts(query), [query]);
  const suggestion = useMemo(() => (results.length === 0 ? didYouMean(query) : null), [results, query]);

  useEffect(() => {
    if (!query) return;
    push(query);
    track(results.length ? { type: 'search', query, results: results.length } : { type: 'search_no_results', query });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <>
      <Seo title={`Resultados para "${query}"`} noindex canonical={`/busca?q=${encodeURIComponent(query)}`} />
      <div className="mx-auto max-w-[1600px] px-3 pt-4 sm:px-4">
        <Breadcrumbs items={[{ label: 'Busca', to: '/busca' }, { label: query || '—' }]} />
      </div>
      <ProductListPage
        title={`Resultados para "${query}"`}
        source={results}
        emptyHint={suggestion ? `Você quis dizer "${suggestion}"?` : 'Tente termos mais gerais ou revise a ortografia.'}
      />
    </>
  );
}
