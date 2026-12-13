import { Link } from 'react-router-dom';
import { countries } from '../data';

export function CountryList() {
  return (
    <section className="card stack" aria-label="Countries">
      <h2>Countries</h2>
      <ul>
        {countries.map((c) => (
          <li key={c.id}>
            <Link to={`/country/${c.id}`}>{c.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
