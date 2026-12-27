import type { IncomingMessage } from 'node:http';
import type { Plugin } from 'vite';
import type { RoleDraft, UserDraft } from '../src/app/types';
import { createUsersService, HttpError } from './usersService';

async function readJson<T>(req: IncomingMessage): Promise<T> {
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text) as T;
}

/** A small, real HTTP API inside the Vite dev server. The data goes back to the start on a restart. */
export function usersApiPlugin(): Plugin {
  let service = createUsersService();

  async function route(req: IncomingMessage): Promise<unknown> {
    const [, , resource, id] = (req.url ?? '').split('?')[0]!.split('/');
    switch (`${req.method} ${resource}${id ? '/:id' : ''}`) {
      case 'GET users':
        return service.listUsers();
      case 'POST users':
        return service.createUser(await readJson<UserDraft>(req));
      case 'PUT users/:id':
        return service.updateUser(id!, await readJson<UserDraft>(req));
      case 'DELETE users/:id':
        return service.removeUser(id!);
      case 'GET roles':
        return service.listRoles();
      case 'POST roles':
        return service.createRole(await readJson<RoleDraft>(req));
      case 'POST reset': // the e2e tests call this, so every test starts with the same data
        service = createUsersService();
        return undefined;
      default:
        throw new HttpError(404, 'Not found');
    }
  }

  return {
    name: 'users-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        const send = (status: number, body?: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(body === undefined ? undefined : JSON.stringify(body));
        };
        route(req).then(
          (body) => send(body === undefined ? 204 : 200, body),
          (error: unknown) =>
            error instanceof HttpError
              ? send(error.status, { message: error.message })
              : send(500, { message: 'Server error' }),
        );
      });
    },
  };
}
