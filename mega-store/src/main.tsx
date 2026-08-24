import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { StoreProvider } from '@/state/store';
import App from './App';
import '@/styles/index.css';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root não encontrado');

/**
 * O deploy normal (Netlify) usa BrowserRouter com URLs limpas — o
 * netlify.toml redireciona todas as rotas para index.html.
 * O build "portátil" (VITE_ROUTER=hash) usa HashRouter, que funciona sem
 * nenhum servidor: abrindo o HTML direto do disco ou como prévia estática.
 */
const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter;

createRoot(rootEl).render(
  <StrictMode>
    <Router>
      <StoreProvider>
        <App />
      </StoreProvider>
    </Router>
  </StrictMode>,
);

// PWA: registra o service worker após o carregamento, sem atrapalhar o LCP.
// Só faz sentido no deploy real servido por HTTP — o build portátil não registra.
if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.VITE_ROUTER !== 'hash') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* app funciona normalmente sem SW */ });
  });
}
