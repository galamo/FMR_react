import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import '@shared/ui/styles.css';
import './shop.css';
import { App } from './App';
import { store } from './store/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Provider makes the store available to every useSelector and useDispatch below it. */}
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
