import { Link, useParams } from 'react-router-dom';
import { getCountry } from '../data';

export function CountryDetail() {
  const { countryId } = useParams<{ countryId: string }>();
  const country = getCountry(countryId);

  return (
    <section className="card stack" aria-label="Country">
      <h2>{country ? country.name : 'Not found'}</h2>
      {country && <p>{country.region}</p>}
      <p className="small muted">
        useParams() → <code>{JSON.stringify({ countryId })}</code>
      </p>
      <Link to="/">Back</Link>
    </section>
  );
}
