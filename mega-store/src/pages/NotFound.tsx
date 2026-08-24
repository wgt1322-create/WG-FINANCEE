import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { Seo } from '@/components/common/Seo';

export default function NotFound() {
  return (
    <>
      <Seo title="Página não encontrada" noindex />
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <p className="text-6xl font-extrabold text-brand-500/30">404</p>
        <h1 className="mt-2 text-lg font-extrabold">Página não encontrada</h1>
        <p className="mt-1.5 text-[13px] text-mute">O link que você acessou pode estar quebrado ou a página foi movida.</p>
        <div className="mt-5 flex gap-2">
          <Link to="/" className="btn btn-primary btn-md"><Home size={14} /> Ir para a home</Link>
          <Link to="/produtos" className="btn btn-outline btn-md"><Search size={14} /> Ver produtos</Link>
        </div>
      </div>
    </>
  );
}
