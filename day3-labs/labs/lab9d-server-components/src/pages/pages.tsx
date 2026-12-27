import { formatMoney } from '@shared/money';
import { Card } from '@shared/ui/Card';
import { Intro, LabInfo } from '@shared/ui/LabInfo';
import { AddNoteForm } from '../client/AddNoteForm';
import { ClientOrders } from '../client/ClientOrders';
import { Flow } from '../client/Flow';
import { BrokenClock, FixedClock, HydrationReport, LikeButton } from '../client/HydrationDemos';
import { OrderFilter } from '../client/OrderFilter';
import { PayloadViewer } from '../client/PayloadViewer';
import { findNotes, findOrders } from '../server/ordersDb';

// No 'use client' at the top of this file, so every component here is a Server Component.

export function ClientFetchPage() {
  return (
    <>
      <Intro kind="without" title="The browser does all the work">
        Reload and watch “Loading orders…”. Then choose View page source and search for the first customer’s name. It is not in the HTML.
      </Intro>
      <Card title="Orders · Client Component">
        <ClientOrders />
      </Card>
    </>
  );
}

export async function ServerOrdersPage() {
  const orders = await findOrders(); // straight from the database: no API, no Effect, no loading state

  return (
    <>
      <Intro kind="with" title="The server does the work">
        Reload: the orders are there at once, and the first customer’s name is in the page source. Only the filter is a Client Component.
      </Intro>
      <Card title="Orders · Server Component">
        <OrderFilter
          rows={orders.map((order) => ({
            id: order.id,
            customer: order.customer,
            row: (
              <>
                <code>{order.id}</code> {order.customer} <span className="badge">{formatMoney(order.total)}</span>
              </>
            ),
          }))}
        />
      </Card>
      <Card title="What travels to the browser?">
        <p>
          Not the component’s code: its <strong>result</strong>. Look for plain tags such as <code>&quot;code&quot;</code>, and for a
          reference to <code>OrderFilter</code>, whose code the browser does need.
        </p>
        <PayloadViewer />
      </Card>
    </>
  );
}

export async function ServerFunctionPage() {
  const notes = await findNotes('ORD-2041');

  return (
    <>
      <Intro kind="with" title="Call the server like a function">
        Add a note with the Network tab open. One POST runs <code>addNote</code> on the server and brings back the updated list. There is no API
        route to write.
      </Intro>
      <Card title="Notes · ORD-2041">
        <ul>
          {notes.map((note, i) => (
            <li key={i}>{note}</li>
          ))}
        </ul>
        <AddNoteForm />
      </Card>
    </>
  );
}

export function HydrationPage({ url }: { url: URL }) {
  const broken = url.searchParams.has('mismatch');

  return (
    <>
      <Intro kind="info" title="HTML first, then React wakes it up">
        Hydration connects React to HTML that is already on screen. Until it finishes, buttons do nothing. The first browser render must match
        the server’s HTML.
      </Intro>
      <div className="grid-2">
        <Card title="1 · Visible is not interactive">
          <p>
            <a href="/hydration?hydrateAfter=4000">Reload with hydration 4 seconds late</a>, and click straight away.
          </p>
          <LikeButton />
        </Card>
        <Card title="2 · Server and browser must agree">
          {broken ? <BrokenClock /> : <FixedClock />}
          <p>
            {broken ? (
              <a href="/hydration">Use the fixed clock</a>
            ) : (
              <a href="/hydration?mismatch">Use the broken clock</a>
            )}
          </p>
          <HydrationReport />
        </Card>
      </div>
    </>
  );
}

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>Where each component runs, and what is sent to the browser.</>}
        steps={[
          <>In <strong>Client fetch</strong>, reload and look at the page source.</>,
          <>In <strong>Server Component</strong>, do the same, then open the RSC payload.</>,
          <>In <strong>Server Function</strong>, send an empty note, then a real one.</>,
          <>In <strong>Hydration</strong>, try the late version and the broken clock.</>,
        ]}
        files={[
          ['src/client/ClientOrders.tsx', 'fetch in an Effect'],
          ['src/pages/pages.tsx', 'async Server Components'],
          ['src/server/actions.ts', "a Server Function, marked 'use server'"],
          ['src/client/HydrationDemos.tsx', 'a mismatch, and use(browser())'],
          ['src/framework/', 'what a framework does for you'],
        ]}
      />
      <Flow />
    </>
  );
}
