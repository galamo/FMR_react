import { countries, getCountry } from '../data';
import { PageState } from '../PageState';

/**
 * ❌ No router: plain <a href> links and a hand-parsed query string.
 * Every click is a full document load: the browser throws away the JS heap, re-downloads,
 * re-runs every module and mounts React from scratch. All component state is lost.
 */
export function ReloadApp() {
  const id = new URLSearchParams(location.search).get('country');
  const country = id === null ? undefined : getCountry(id);
  const listHref = location.pathname + '#/without-router';

  return (
    <>
      <PageState />
      <p className="small muted">
        Parsed by hand: <code>{`location.search = "${location.search}"`}</code>
      </p>
      {id === null ? (
        <section className="card stack" aria-label="Countries">
          <h2>Countries</h2>
          <ul>
            {countries.map((c) => (
              <li key={c.id}>
                <a href={`?country=${c.id}#/without-router`}>{c.name}</a>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="card stack" aria-label="Country">
          <h2>{country ? country.name : 'Not found'}</h2>
          {country && <p>{country.region}</p>}
          <a href={listHref}>Back</a>
        </section>
      )}
    </>
  );
}
