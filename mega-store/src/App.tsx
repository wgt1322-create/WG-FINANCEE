import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { StoreLayout } from '@/components/layout/StoreLayout';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { IntroSequence } from '@/components/layout/IntroSequence';
import { RevealController } from '@/components/common/RevealController';
import { PageLoader } from '@/components/common/PageLoader';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Páginas da loja — code-split por rota para manter o bundle inicial enxuto.
const Home = lazy(() => import('@/pages/Home'));
const Products = lazy(() => import('@/pages/Products'));
const ProductDetail = lazy(() => import('@/pages/ProductDetail'));
const Category = lazy(() => import('@/pages/Category'));
const Deals = lazy(() => import('@/pages/Deals'));
const Search = lazy(() => import('@/pages/Search'));
const Cart = lazy(() => import('@/pages/Cart'));
const Checkout = lazy(() => import('@/pages/Checkout'));
const Login = lazy(() => import('@/pages/Login'));
const Signup = lazy(() => import('@/pages/Signup'));
const Wishlist = lazy(() => import('@/pages/Wishlist'));
const Compare = lazy(() => import('@/pages/Compare'));
const Orders = lazy(() => import('@/pages/Orders'));
const Tracking = lazy(() => import('@/pages/Tracking'));
const Faq = lazy(() => import('@/pages/Faq'));
const Contact = lazy(() => import('@/pages/Contact'));
const Privacy = lazy(() => import('@/pages/Privacy'));
const Terms = lazy(() => import('@/pages/Terms'));
const Returns = lazy(() => import('@/pages/Returns'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const AccountOverview = lazy(() => import('@/pages/account/AccountOverview'));
const Addresses = lazy(() => import('@/pages/account/Addresses'));
const Coupons = lazy(() => import('@/pages/account/Coupons'));
const Loyalty = lazy(() => import('@/pages/account/Loyalty'));
const Referral = lazy(() => import('@/pages/account/Referral'));
const Notifications = lazy(() => import('@/pages/account/Notifications'));
const Security = lazy(() => import('@/pages/account/Security'));

// Painel administrativo — separado em seu próprio chunk.
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('@/pages/admin/Products'));
const AdminOrders = lazy(() => import('@/pages/admin/Orders'));
const AdminCustomers = lazy(() => import('@/pages/admin/Customers'));
const AdminInventory = lazy(() => import('@/pages/admin/Inventory'));
const AdminCoupons = lazy(() => import('@/pages/admin/Coupons'));
const AdminMarketing = lazy(() => import('@/pages/admin/Marketing'));
const AdminSupport = lazy(() => import('@/pages/admin/Support'));
const AdminReports = lazy(() => import('@/pages/admin/Reports'));
const AdminSettings = lazy(() => import('@/pages/admin/Settings'));

export default function App() {
  return (
    <ErrorBoundary>
      <IntroSequence />
      <RevealController />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/produtos" element={<Products />} />
            <Route path="/produto/:slug" element={<ProductDetail />} />
            <Route path="/categoria/:slug" element={<Category />} />
            <Route path="/ofertas" element={<Deals />} />
            <Route path="/busca" element={<Search />} />
            <Route path="/carrinho" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Signup />} />
            <Route path="/favoritos" element={<Wishlist />} />
            <Route path="/comparar" element={<Compare />} />
            <Route path="/pedidos" element={<Orders />} />
            <Route path="/rastreamento" element={<Tracking />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/contato" element={<Contact />} />
            <Route path="/politica-de-privacidade" element={<Privacy />} />
            <Route path="/termos" element={<Terms />} />
            <Route path="/trocas-e-devolucoes" element={<Returns />} />

            <Route path="/minha-conta" element={<AccountOverview />} />
            <Route path="/minha-conta/enderecos" element={<Addresses />} />
            <Route path="/minha-conta/cupons" element={<Coupons />} />
            <Route path="/minha-conta/fidelidade" element={<Loyalty />} />
            <Route path="/minha-conta/indicacao" element={<Referral />} />
            <Route path="/minha-conta/notificacoes" element={<Notifications />} />
            <Route path="/minha-conta/seguranca" element={<Security />} />

            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="produtos" element={<AdminProducts />} />
            <Route path="pedidos" element={<AdminOrders />} />
            <Route path="clientes" element={<AdminCustomers />} />
            <Route path="estoque" element={<AdminInventory />} />
            <Route path="cupons" element={<AdminCoupons />} />
            <Route path="marketing" element={<AdminMarketing />} />
            <Route path="atendimento" element={<AdminSupport />} />
            <Route path="relatorios" element={<AdminReports />} />
            <Route path="configuracoes" element={<AdminSettings />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
