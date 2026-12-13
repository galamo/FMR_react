import { useCallback, useSyncExternalStore } from 'react';

/**
 * Navigation state: one value in the URL query string (`?status=paid&q=ada`).
 *
 * The URL is an EXTERNAL store, so it is read with useSyncExternalStore:
 *  - the browser's Back/Forward buttons fire `popstate`;
 *  - our own pushState/replaceState fire nothing, so we dispatch `urlstatechange` ourselves.
 * The lab's hash route (`#/orders-desk`) is untouched: only the search part changes.
 */
const URL_EVENT = 'urlstatechange';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
}

const getSearch = () => window.location.search;
const getServerSearch = () => '';

export interface SetUrlStateOptions {
  /** replace = don't add a history entry (use it for every keystroke of a search box). */
  replace?: boolean;
}

export function useUrlState(key: string, defaultValue = ''): [string, (next: string, options?: SetUrlStateOptions) => void] {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const value = new URLSearchParams(search).get(key) ?? defaultValue;

  const setValue = useCallback(
    (next: string, { replace = false }: SetUrlStateOptions = {}) => {
      const url = new URL(window.location.href);
      if (next === defaultValue || next === '') url.searchParams.delete(key);
      else url.searchParams.set(key, next);
      if (url.href === window.location.href) return;
      if (replace) window.history.replaceState(window.history.state, '', url);
      else window.history.pushState(window.history.state, '', url);
      window.dispatchEvent(new Event(URL_EVENT));
    },
    [key, defaultValue],
  );

  return [value, setValue];
}
