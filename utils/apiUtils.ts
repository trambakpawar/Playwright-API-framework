import type { APIRequestContext, APIResponse } from '@playwright/test';

export type ApiRequestOptions = NonNullable<
  Parameters<APIRequestContext['fetch']>[1]
>;

export interface ApiRequestLog {
  method: string;
  path: string;
  status: number | null;
  durationMs: number;
}

export class ApiRequestBuilder {
  private readonly headers: Record<string, string> = {};
  private readonly params: Record<string, string | number | boolean> = {};
  private body: unknown;
  private hasBody = false;

  withHeader(name: string, value: string): this {
    this.headers[name] = value;
    return this;
  }

  withQueryParam(name: string, value: string | number | boolean): this {
    this.params[name] = value;
    return this;
  }

  withBody(body: unknown): this {
    this.body = body;
    this.hasBody = true;
    return this;
  }

  build(): ApiRequestOptions {
    return {
      ...(Object.keys(this.headers).length > 0
        ? { headers: { ...this.headers } }
        : {}),
      ...(Object.keys(this.params).length > 0
        ? { params: { ...this.params } }
        : {}),
      ...(this.hasBody ? { data: this.body } : {}),
    };
  }
}

export class ApiClient {
  private readonly requestLogs: ApiRequestLog[] = [];

  constructor(private readonly request: APIRequestContext) {}

  get logs(): readonly ApiRequestLog[] {
    return this.requestLogs;
  }

  get(url: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('GET', url, options);
  }

  post(url: string, options: ApiRequestOptions = {}): Promise<APIResponse> {
    return this.send('POST', url, options);
  }

  private async send(
    method: string,
    url: string,
    options: ApiRequestOptions,
  ): Promise<APIResponse> {
    const startedAt = Date.now();
    try {
      const response = await this.request.fetch(url, { ...options, method });
      this.requestLogs.push({
        method,
        path: this.pathOnly(url),
        status: response.status(),
        durationMs: Date.now() - startedAt,
      });
      return response;
    } catch (error) {
      this.requestLogs.push({
        method,
        path: this.pathOnly(url),
        status: null,
        durationMs: Date.now() - startedAt,
      });
      throw error;
    }
  }

  private pathOnly(url: string): string {
    try {
      return new URL(url, 'http://api.local').pathname;
    } catch {
      return url.split('?')[0];
    }
  }
}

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
  api: ApiClient,
  url: string,
  options?: ApiRequestOptions,
): Promise<T> {
  const response = await api.get(url, options);
  await expectStatus(response, 200);
  return response.json() as Promise<T>;
}

export async function postJson<T>(
  api: ApiClient,
  url: string,
  data: unknown,
  expectedStatus: number,
): Promise<T> {
  const options = new ApiRequestBuilder().withBody(data).build();
  const response = await api.post(url, options);
  await expectStatus(response, expectedStatus);
  return response.json() as Promise<T>;
}
