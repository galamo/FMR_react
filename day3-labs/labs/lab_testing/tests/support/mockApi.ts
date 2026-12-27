import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { createUsersService, HttpError } from '../../server/usersService';
import type { RoleDraft, UserDraft } from '../../src/app/types';

let service = createUsersService();

/** Run one service call and turn its result, or its error, into an HTTP response. */
function reply(run: () => object | void) {
  try {
    const body = run();
    return body === undefined ? new HttpResponse(null, { status: 204 }) : HttpResponse.json(body);
  } catch (error) {
    if (!(error instanceof HttpError)) throw error;
    return HttpResponse.json({ message: error.message }, { status: error.status });
  }
}

// One handler for each endpoint. The app calls fetch as usual: it does not know about MSW.
const handlers = [
  http.get('/api/users', () => reply(() => service.listUsers())),
  http.get('/api/roles', () => reply(() => service.listRoles())),
  http.post<never, UserDraft>('/api/users', async ({ request }) => {
    const draft = await request.json();
    return reply(() => service.createUser(draft));
  }),
  http.put<{ id: string }, UserDraft>('/api/users/:id', async ({ request, params }) => {
    const draft = await request.json();
    return reply(() => service.updateUser(params.id, draft));
  }),
  http.delete<{ id: string }>('/api/users/:id', ({ params }) => reply(() => service.removeUser(params.id))),
  http.post<never, RoleDraft>('/api/roles', async ({ request }) => {
    const draft = await request.json();
    return reply(() => service.createRole(draft));
  }),
];

export const mockApi = setupServer(...handlers);

/** Call this once at the top of an integration test file. */
export function setupMockApi() {
  beforeAll(() => mockApi.listen({ onUnhandledRequest: 'error' })); // a forgotten endpoint fails the test
  beforeEach(() => {
    service = createUsersService(); // every test starts with the same three users
  });
  afterEach(() => mockApi.resetHandlers()); // remove what one test added with mockApi.use()
  afterAll(() => mockApi.close());
}
