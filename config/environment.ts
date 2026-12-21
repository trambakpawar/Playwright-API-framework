import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

export const targetEnvironments = ['dev', 'qa', 'sit', 'uat'] as const;
export type TargetEnvironment = (typeof targetEnvironments)[number];

export interface EnvironmentConfig {
  targetEnvironment: TargetEnvironment;
  baseURL: string;
  apiToken?: string;
  authBaseURL?: string;
  authUsername?: string;
  authPassword?: string;
  databaseUrl?: string;
  dbHost?: string;
  dbPort: number;
  dbName?: string;
}

function getString(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = env[key]?.trim();
  return value || undefined;
}

function isTargetEnvironment(value: string): value is TargetEnvironment {
  return (targetEnvironments as readonly string[]).includes(value);
}

function getProfileValue(
  env: NodeJS.ProcessEnv,
  target: TargetEnvironment,
  key: string,
): string | undefined {
  return (
    getString(env, `${target.toUpperCase()}_${key}`) ??
    (target === 'dev' ? getString(env, key) : undefined)
  );
}

function createDatabaseUrl(
  host: string | undefined,
  port: number,
  database: string | undefined,
  username: string | undefined,
  password: string | undefined,
): string | undefined {
  if (!username && !password) {
    return undefined;
  }

  if (!host || !database || !username || !password) {
    throw new Error(
      'Configure DB_HOST, DB_NAME, DB_USER, and DB_PASSWORD together, or set DATABASE_URL',
    );
  }

  return `postgresql://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`;
}

export function loadEnvironment(
  env: NodeJS.ProcessEnv = process.env,
): EnvironmentConfig {
  const rawTarget = getString(env, 'TEST_ENV')?.toLowerCase() ?? 'qa';
  if (!isTargetEnvironment(rawTarget)) {
    throw new Error(
      `Invalid TEST_ENV "${rawTarget}". Expected one of: ${targetEnvironments.join(', ')}`,
    );
  }

  const baseURL =
    getProfileValue(env, rawTarget, 'BASE_URL') ??
    (rawTarget === 'dev'
      ? getString(env, 'API_BASE_URL') ?? 'https://jsonplaceholder.typicode.com'
      : undefined);

  if (!baseURL) {
    throw new Error(
      `Set ${rawTarget.toUpperCase()}_BASE_URL or BASE_URL to run tests in ${rawTarget.toUpperCase()}`,
    );
  }

  const dbHost = getProfileValue(env, rawTarget, 'DB_HOST');
  const dbName = getProfileValue(env, rawTarget, 'DB_NAME');
  const dbUser = getProfileValue(env, rawTarget, 'DB_USER');
  const dbPassword = getProfileValue(env, rawTarget, 'DB_PASSWORD');
  const rawDbPort = getProfileValue(env, rawTarget, 'DB_PORT');
  const dbPort = rawDbPort ? Number(rawDbPort) : 5432;

  if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new Error(`Invalid database port "${rawDbPort}"`);
  }

  const databaseUrl =
    getProfileValue(env, rawTarget, 'DATABASE_URL') ??
    createDatabaseUrl(dbHost, dbPort, dbName, dbUser, dbPassword);

  return {
    targetEnvironment: rawTarget,
    baseURL,
    apiToken:
      getString(env, `${rawTarget.toUpperCase()}_API_TOKEN`) ??
      getString(env, 'API_TOKEN'),
    authBaseURL:
      getProfileValue(env, rawTarget, 'AUTH_BASE_URL') ??
      (rawTarget === 'dev' ? 'https://dummyjson.com' : undefined),
    authUsername: getProfileValue(env, rawTarget, 'AUTH_USERNAME'),
    authPassword: getProfileValue(env, rawTarget, 'AUTH_PASSWORD'),
    databaseUrl,
    dbHost,
    dbPort,
    dbName,
  };
}

function parseEnvFile(path: string): NodeJS.ProcessEnv {
  if (!existsSync(path)) {
    return {};
  }

  return dotenv.parse(readFileSync(path, 'utf8'));
}

function loadConfiguredEnvironment(): EnvironmentConfig {
  const rootEnvPath = resolve(__dirname, '..', '.env');
  const rootEnv = parseEnvFile(rootEnvPath);
  const rawTarget =
    getString(process.env, 'TEST_ENV') ??
    getString(rootEnv, 'TEST_ENV') ??
    'qa';
  const target = rawTarget.toLowerCase();

  if (!isTargetEnvironment(target)) {
    throw new Error(
      `Invalid TEST_ENV "${rawTarget}". Expected one of: ${targetEnvironments.join(', ')}`,
    );
  }

  const profilePath = resolve(__dirname, '..', 'env', `.env.${target}`);
  if (!existsSync(profilePath)) {
    throw new Error(`Environment profile file not found: ${profilePath}`);
  }

  const profileEnv = parseEnvFile(profilePath);
  const profileWithOverrides = { ...profileEnv };
  const profileKeys = [
    'BASE_URL',
    'AUTH_BASE_URL',
    'AUTH_USERNAME',
    'AUTH_PASSWORD',
    'DATABASE_URL',
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'DB_USER',
    'DB_PASSWORD',
  ];
  for (const key of profileKeys) {
    const value = getString(profileEnv, key);
    if (value) {
      profileWithOverrides[`${target.toUpperCase()}_${key}`] = value;
    }
  }

  const mergedEnv: NodeJS.ProcessEnv = {
    ...rootEnv,
    ...profileWithOverrides,
    ...process.env,
    TEST_ENV: target,
  };

  return loadEnvironment(mergedEnv);
}

export const environment = loadConfiguredEnvironment();
export const config = environment;
