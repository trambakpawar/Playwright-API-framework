
import dotenv from 'dotenv';

const environment = process.env.TEST_ENV || 'qa';

const allowedEnvironments = ['dev', 'qa', 'sit', 'uat'];

if (!allowedEnvironments.includes(environment)) {
  throw new Error(`Invalid environment: ${environment}`);
}

dotenv.config({
  path: `env/.env.${environment}`
});

export const config = {
  environment,
  baseURL: process.env.BASE_URL!,
  apiToken: process.env.API_TOKEN!,
  dbHost: process.env.DB_HOST,
  dbPort: Number(process.env.DB_PORT || 5432),
  dbName: process.env.DB_NAME
};
