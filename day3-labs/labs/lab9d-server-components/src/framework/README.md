# The small framework

Next.js or React Router do this part for you. It is here so you can see that there is no magic. You don't need to edit it.

| File | Runs in | Job |
|---|---|---|
| `entry.rsc.tsx` | server | Runs Server Components and Server Functions. The output is the **RSC payload** |
| `entry.ssr.tsx` | server | Turns the payload into **HTML** for the first page load |
| `entry.browser.tsx` | browser | Fetches the payload and **hydrates** the HTML. Sends Server Function calls to the server |
