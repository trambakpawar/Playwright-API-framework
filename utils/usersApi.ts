import { getJson, postJson, type ApiClient } from './apiUtils';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export interface NewUser {
  name: string;
  username: string;
  email: string;
}

export class UsersApi {
  constructor(private readonly api: ApiClient) {}

  list(): Promise<User[]> {
    return getJson<User[]>(this.api, '/users');
  }

  getById(id: number): Promise<User> {
    return getJson<User>(this.api, `/users/${id}`);
  }

  create(user: NewUser): Promise<User> {
    return postJson<User>(this.api, '/users', user, 201);
  }
}
