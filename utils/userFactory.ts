import { randomUUID } from 'node:crypto';
import type { NewUser } from './usersApi';

export function createUser(overrides: Partial<NewUser> = {}): NewUser {
  const uniqueId = randomUUID();

  return {
    name: 'API Test User',
    username: `api-${uniqueId}`,
    email: `api-${uniqueId}@example.test`,
    ...overrides,
  };
}
