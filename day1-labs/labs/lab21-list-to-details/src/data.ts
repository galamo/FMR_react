export type Country = { id: string; name: string; region: string };

export const countries: readonly Country[] = [
  { id: 'pt', name: 'Portugal', region: 'Europe' },
  { id: 'no', name: 'Norway', region: 'Europe' },
  { id: 'jp', name: 'Japan', region: 'Asia' },
  { id: 'br', name: 'Brazil', region: 'Americas' },
  { id: 'eg', name: 'Egypt', region: 'Africa' },
];

export function getCountry(id: string | undefined): Country | undefined {
  return countries.find((c) => c.id === id);
}

/** Evaluated once per document load. If this changes, the browser reloaded the whole page. */
export const PAGE_LOADED_AT = new Date().toLocaleTimeString(undefined, { hour12: false }) + '.' + String(Date.now() % 1000).padStart(3, '0');
