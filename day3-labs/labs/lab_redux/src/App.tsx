import { Link, Route, Routes } from 'react-router';
import { Header } from './components/Header';
import { StateInspector } from './components/StateInspector';
import { CartPage } from './pages/CartPage';
import { ProductsPage } from './pages/ProductsPage';

export function App() {
  return (
    <>
      <Header />
      <main className="shop-main">
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Go to products</Link></p>} />
        </Routes>
        <StateInspector />
      </main>
    </>
  );
}
