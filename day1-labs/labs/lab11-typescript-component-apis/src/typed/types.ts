export type Idle = { status: 'idle' };
export type Loading = { status: 'loading' };
export type Failed = { status: 'error'; message: string };
export type RequestState = Idle | Loading | Failed;

export type User = { id: string; name: string; role: 'admin' | 'member' };
export type City = { id: string; name: string };
export type Account = { name: string; email: string };

export type HasId = { id: string };

export type Draft = Partial<Account>;
