import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { PageState } from '../PageState';
import { CountryDetail } from './CountryDetail';
import { CountryList } from './CountryList';

function CurrentPath() {
  const { pathname } = useLocation();
  return (
    <p className="small muted">
      Router location: <code>{pathname}</code>
    </p>
  );
}

/**
 * The lab shell owns `#/<route>`, so the router lives under that prefix (basename).
 * In the standalone plan this is <BrowserRouter> in main.tsx and the URLs are /country/jp.
 */
export function RouterApp() {
  return (
    <HashRouter basename="/with-router">
      <PageState />
      <CurrentPath />
      <Routes>
        <Route path="/" element={<CountryList />} />
        <Route path="/country/:countryId" element={<CountryDetail />} />
        <Route path="*" element={<h2>Not found</h2>} />
      </Routes>
    </HashRouter>
  );
}
