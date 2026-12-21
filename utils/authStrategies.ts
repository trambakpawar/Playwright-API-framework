export interface AuthStrategy {
  getHeaders(): Record<string, string>;
}

export class NoAuthStrategy implements AuthStrategy {
  getHeaders(): Record<string, string> {
    return {};
  }
}

export class BearerTokenStrategy implements AuthStrategy {
  constructor(private readonly token: string) {}

  getHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${this.token}` };
  }
}

export function createAuthStrategy(token?: string): AuthStrategy {
  return token ? new BearerTokenStrategy(token) : new NoAuthStrategy();
}
