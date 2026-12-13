import { HashRouter, NavLink, Route, Routes } from 'react-router-dom';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { UsersFast, UsersSlow } from './pages/Users';

/**
 * React Router inside the lab: the lab shell owns `#/<route>`, so the router uses that as its basename
 * (`#/without-vitals/users`). In a standalone app this would be <BrowserRouter> with `/users`.
 */
export function VitalsApp({ basename, variant }: { basename: string; variant: 'slow' | 'fast' }) {
  return (
    <HashRouter basename={basename}>
      <nav aria-label="Vitals pages" className="tabs">
        <NavLink to="/" end className="btn">
          Home
        </NavLink>
        <NavLink to="/products" className="btn">
          Products
        </NavLink>
        <NavLink to="/users" className="btn">
          Users
        </NavLink>
        <button type="button" className="btn btn-ghost" onClick={() => location.reload()}>
          ↻ Reload this page (new LCP)
        </button>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/users" element={variant === 'slow' ? <UsersSlow /> : <UsersFast />} />
      </Routes>
    </HashRouter>
  );
}
