import type { APIRequestContext, APIResponse } from '@playwright/test';

export async function expectStatus(
  response: APIResponse,
  expectedStatus: number,
): Promise<void> {
  if (response.status() !== expectedStatus) {
    throw new Error(
      `Expected HTTP ${expectedStatus}, received ${response.status()} ${response.statusText()}`,
    );
  }
}

export async function getJson<T>(
  request: APIRequestContext,
  url: string,
): Promise<T> {
  const response = await request.get(url);
  await expectStatus(response, 200);
  return response.json() as Promise<T>;
}

export async function postJson<T>(
  request: APIRequestContext,
  url: string,
  data: unknown,
  expectedStatus: number,
): Promise<T> {
  const response = await request.post(url, { data });
  await expectStatus(response, expectedStatus);
  return response.json() as Promise<T>;
}
