import { Link } from 'react-router-dom';
import { Heart, Share2, ShoppingCart } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useCart, useStore, useWishlist } from '@/state/store';
import { ProductGrid } from '@/components/product/ProductGrid';
import { EmptyState, Button } from '@/components/ui/primitives';

export default function Wishlist() {
  const wishlist = useWishlist();
  const cart = useCart();
  const { toast } = useStore();

  const addAllToCart = () => {
    wishlist.items.filter((p) => p.stock > 0).forEach((p) => cart.add(p, { silent: true }));
    toast({ variant: 'success', title: 'Favoritos adicionados ao carrinho ✓' });
  };

  const share = async () => {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    toast({ variant: 'info', title: 'Link copiado', description: 'Compartilhe sua lista de favoritos.' });
  };

  return (
    <>
      <Seo title="Meus favoritos" noindex canonical="/favoritos" />
      <div className="mx-auto max-w-[1600px] px-3 py-5 sm:px-4">
        <Breadcrumbs items={[{ label: 'Favoritos' }]} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold"><Heart size={20} className="fill-brand-500 text-brand-500" /> Meus favoritos</h1>
            <p className="mt-1 text-[13px] text-mute">{wishlist.items.length} {wishlist.items.length === 1 ? 'produto salvo' : 'produtos salvos'}</p>
          </div>
          {wishlist.items.length > 0 && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={share}><Share2 size={13} /> Compartilhar</Button>
              <Button size="sm" onClick={addAllToCart}><ShoppingCart size={13} /> Adicionar tudo ao carrinho</Button>
            </div>
          )}
        </div>

        {wishlist.items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<Heart size={22} />}
              title="Sua lista de favoritos está vazia"
              description="Toque no coração de qualquer produto para salvá-lo aqui."
              action={<Link to="/produtos" className="btn btn-primary btn-md">Explorar produtos</Link>}
            />
          </div>
        ) : (
          <div className="mt-6"><ProductGrid products={wishlist.items} showStock /></div>
        )}
      </div>
    </>
  );
}
