export interface User {
  id: number;
  name: string;
  city: string;
  orders: number;
}

const FIRST = ['Dana', 'Chen', 'Omer', 'Noa', 'Rita', 'Adam', 'Tal', 'Maya'];
const LAST = ['Katz', 'Levi', 'Cohen', 'Reactor', 'Mizrahi', 'Peretz', 'Biton'];
const CITIES = ['Haifa', 'Tel Aviv', 'Eilat', 'Jerusalem', 'Netanya'];

/** The same 10,000 users on every run: a baseline needs the same data. */
export const USERS: readonly User[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  name: `${FIRST[i % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`,
  city: CITIES[(i * 7) % CITIES.length] ?? '',
  orders: (i * 37) % 100,
}));

export function filterUsers(users: readonly User[], search: string): readonly User[] {
  const text = search.toLowerCase();
  return users.filter((user) => user.name.toLowerCase().includes(text));
}

/** A slow calculation that does not depend on the search. */
export function ordersPerCity(users: readonly User[]): { city: string; score: number }[] {
  return CITIES.map((city) => {
    let score = 0;
    for (let pass = 0; pass < 1500; pass++) {
      for (const user of users) if (user.city === city) score += Math.sqrt(user.orders + pass);
    }
    return { city, score: Math.round(score / 10_000) };
  });
}
