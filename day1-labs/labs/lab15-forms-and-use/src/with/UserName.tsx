import { Suspense, use, useState } from 'react';
import { userPromise } from '../api';

/** Reads the module-level promise. Never creates one during render. */
function UserName() {
  const user = use(userPromise);
  return <p className="big-number">{user.name}</p>;
}

export function UserSection() {
  const [show, setShow] = useState(true);
  return (
    <section className="card stack" aria-label="use">
      <h2>
        <code>use()</code> <span className="badge badge-success">one promise, created once</span>
      </h2>
      <label className="row">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show user
      </label>
      {show && (
        <Suspense fallback={<p>Loading user…</p>}>
          <UserName />
        </Suspense>
      )}
      <p className="demo-note">Uncheck and check again: “Ada” is back on the next paint. The promise already resolved.</p>
    </section>
  );
}
