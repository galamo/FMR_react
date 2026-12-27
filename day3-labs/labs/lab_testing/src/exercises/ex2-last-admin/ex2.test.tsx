import { it } from 'vitest';
import { setupMockApi } from '../../../tests/support/mockApi';

// The rule: at least one user must be an Admin. The server refuses to break it.
// Write the integration tests. Look at tests/3-integration/ for examples.

setupMockApi();

it.todo('does not remove the last Admin: shows the reason, and Ada stays in the table');
it.todo('does not take the Admin role from the last Admin');
it.todo('removes Ada after Ben becomes an Admin');
