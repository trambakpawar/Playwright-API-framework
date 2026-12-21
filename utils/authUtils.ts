import type { APIRequestContext } from '@playwright/test';
import { environment } from '../config/environment';

interface LoginResponse {
  accessToken: string;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export function getAuthCredentials(
  developmentDefaults: AuthCredentials,
): AuthCredentials {
  const { authUsername, authPassword, targetEnvironment } = environment;

  if (authUsername && authPassword) {
    return { username: authUsername, password: authPassword };
  }

  if (!authUsername && !authPassword && targetEnvironment === 'dev') {
    return developmentDefaults;
  }

  const prefix = targetEnvironment.toUpperCase();
  throw new Error(
    `Set both ${prefix}_AUTH_USERNAME and ${prefix}_AUTH_PASSWORD`,
  );
}

export async function login(
  request: APIRequestContext,
  username: string,
  password: string,
): Promise<string> {
  if (!environment.authBaseURL) {
    const prefix = environment.targetEnvironment.toUpperCase();
    throw new Error(
      `Set ${prefix}_AUTH_BASE_URL to run authentication tests`,
    );
  }

  const response = await request.post(`${environment.authBaseURL}/auth/login`, {
    data: { username, password },
  });

  if (!response.ok()) {
    throw new Error(`Login failed with HTTP ${response.status()}`);
  }

  const result = (await response.json()) as Partial<LoginResponse>;
  if (typeof result.accessToken !== 'string' || result.accessToken.length === 0) {
    throw new Error('Login response did not contain an access token');
  }

  return result.accessToken;
}
