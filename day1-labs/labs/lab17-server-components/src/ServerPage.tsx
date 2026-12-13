import { Suspense, use, useState, useTransition } from 'react';
import { AddProductForm } from './client/AddProductForm';
import { LikeButton } from './client/LikeButton';
import { addProduct, fetchServerPage } from './server-side/catalog';
import type { ServerRenderedPage } from '@shared/contracts/syllabus';

/**
 * ✅ "Server component" page (simulated).
 * The product list is rendered to HTML by ProductListServer in the API process
 * (api/domain/catalog.tsx). The browser receives finished markup, not data + code.
 * Client islands (LikeButton, AddProductForm) are the only parts that ship JS for this feature.
 */
export function ServerPage() {
  const [pagePromise, setPagePromise] = useState(fetchServerPage);
  const [isRevalidating, startTransition] = useTransition();

  // "revalidatePath('/server')": ask the server to render the page again.
  const revalidate = () => startTransition(() => setPagePromise(fetchServerPage()));

  const addAndRevalidate = async (formData: FormData) => {
    await addProduct(formData);
    revalidate();
  };

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <section className="card stack" aria-label="Server-rendered list">
        <h2>
          Products <span className="badge badge-success">rendered on the server</span> {isRevalidating && <span className="spinner" />}
        </h2>
        <Suspense fallback={<p>Rendering on the server…</p>}>
          <ServerHtml promise={pagePromise} />
        </Suspense>
        <div className="row">
          <span className="small muted">Client island inside the server page:</span>
          <LikeButton productId="p1" />
        </div>
      </section>
      <section className="card stack" aria-label="Add product">
        <h2>Add a product (server function)</h2>
        <AddProductForm action={addAndRevalidate} />
        <p className="demo-note">Add “Eraser”: the API stores it, then the server renders the list again. The like count stays: it is browser state.</p>
      </section>
    </div>
  );
}

function ServerHtml({ promise }: { promise: Promise<ServerRenderedPage> }) {
  const page = use(promise);
  return (
    <>
      {/* The markup came from the server. React does not render (or ship code for) this list. */}
      <div className="server-html" dangerouslySetInnerHTML={{ __html: page.html }} />
      <details>
        <summary className="small">What the server sent ({page.html.length} bytes of HTML)</summary>
        <pre className="code">{page.html}</pre>
      </details>
    </>
  );
}
