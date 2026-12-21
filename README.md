# Playwright API Automation Framework

## 1. Project Overview

This project is an API automation framework starter built with **Playwright
Test, TypeScript, and Node.js**. It contains examples for REST requests,
authentication and authorization, response schema validation, request
chaining, data-driven tests, negative scenarios, and an optional PostgreSQL
check.

The four checked-in environment files currently contain placeholder endpoint,
token, and database values. Replace them with values for your own systems
before running tests. The checked-in values are not real service credentials or
working endpoints.

## 2. Objectives

The framework's intended scope is to:

- Automate REST API tests and verify HTTP responses.
- Exercise authentication and authorization behavior.
- Validate API response schemas.
- Demonstrate request chaining and data-driven tests.
- Cover negative and boundary scenarios.
- Allow optional database verification.
- Produce test reports and support CI execution.

The current sample coverage is intentionally smaller than this full scope. See
[Test Coverage](#12-test-coverage) and [Future Enhancements](#17-future-enhancements)
for implemented and planned capabilities.

## 3. Technology Stack

| Technology | Purpose |
| --- | --- |
| Playwright Test | API request fixtures, test runner, assertions, retries, and reporting |
| TypeScript | Test and utility implementation |
| Node.js | Runtime |
| AJV and ajv-formats | JSON Schema validation |
| PostgreSQL and `pg` | Optional database connectivity check |
| dotenv | Local environment variable loading |
| Git | Version control |
| GitHub Actions / Jenkins | Possible CI runners; no pipeline is currently included |

## 4. Project Structure

```text
playwright-api-framework/
├── config/
│   └── environment.ts
├── env/
│   ├── .env.dev
│   ├── .env.qa
│   ├── .env.sit
│   └── .env.uat
├── test-data/
│   ├── users.json
│   └── testData.json
├── schemas/
│   ├── user.schema.json
│   └── login.schema.json
├── utils/
│   ├── apiUtils.ts
│   ├── authUtils.ts
│   └── dbUtils.ts
├── tests/
│   ├── config/
│   │   └── environment.spec.ts
│   ├── rest-api/
│   │   └── user.api.spec.ts
│   ├── authentication/
│   │   └── auth.api.spec.ts
│   ├── authorization/
│   │   └── authorization.api.spec.ts
│   ├── schema-validation/
│   │   └── schema.api.spec.ts
│   ├── request-chaining/
│   │   └── chaining.api.spec.ts
│   ├── data-driven/
│   │   └── dataDriven.api.spec.ts
│   ├── negative/
│   │   └── negative.api.spec.ts
│   └── database/
│       └── database.api.spec.ts
├── playwright.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── .gitignore
└── README.md
```

`env/.env.*` contains profile settings and is selected by `TEST_ENV`. The root
`.env` is git-ignored but is not loaded by the current config; configure the
profile files or inject environment variables through the shell or CI.

## 5. Framework Features

### 5.1 REST API testing

The current REST tests cover GET and POST examples, status codes, and selected
response body fields. Shared helpers also support GET/POST requests with
expected-status checks. PUT, PATCH, DELETE, general response-header checks, and
full CRUD workflows are not currently implemented.

### 5.2 Authentication and authorization

The source includes a login helper and bearer-token authorization examples.
However, these auth tests currently import an `environment` export that is not
provided by `config/environment.ts`; they are not type-checking successfully.
Basic authentication, role-based access control, admin-versus-user permissions,
and expired-token scenarios are also not covered.

### 5.3 JSON Schema validation

AJV validates representative user and login responses against schemas in
`schemas/`. The schemas check required fields, types, and email formats.

### 5.4 Request chaining

The chaining example obtains a user ID from a list response, then uses that ID
to request and verify the corresponding user. It does not currently create,
update, and delete a record as one workflow.

### 5.5 Data-driven and negative testing

User fixtures in `test-data/users.json` drive multiple user lookup checks.
Negative coverage currently verifies that an unknown user ID returns a not
found response; invalid payloads, duplicate records, invalid methods, and
authentication edge cases remain possible extensions.

### 5.6 Database testing

The database spec is intended to run `SELECT 1` when a database connection is
configured. At present, `dbUtils.ts` expects `environment.databaseUrl`, while
`config/environment.ts` exposes database host/name fields instead; database
checks need configuration alignment before they can be used.

## 6. Architecture

### 6.1 High-level architecture

```mermaid
flowchart TD
    Dev[Developer or CI] --> Runner[Playwright Test runner]
    Runner --> Config[playwright.config.ts]
    Config --> Env[Environment configuration]
    Runner --> Suites[Test suites]
    Suites --> Helpers[API, auth, and database utilities]
    Suites --> Data[Test data and JSON schemas]
    Helpers --> Rest[REST API]
    Helpers --> Auth[Authentication API]
    Helpers --> DB[(Optional PostgreSQL)]
    Runner --> Results[List and HTML reports]
```

Tests use Playwright's `APIRequestContext` directly; this is an API-only starter
and does not automate a browser UI or provision an application server. REST and
authentication endpoints are configured separately. Database access is
independent and only used by the optional database test.

### 6.2 Low-level API request flow

```mermaid
sequenceDiagram
    participant T as Test
    participant P as Playwright request fixture
    participant U as Shared utility (when used)
    participant C as Environment config
    participant S as Sample API
    T->>P: Send request
    opt Test calls a shared utility
        T->>U: Provide request context and inputs
        U->>C: Read auth endpoint when needed
        U->>P: Send HTTP request
    end
    P->>S: HTTP request
    S-->>P: Status and response body
    P-->>T: APIResponse
    T->>T: Assert status, payload, or schema
```

The REST suite uses Playwright's configured `baseURL` and default
`Authorization: Bearer ...` header. The auth helper expects an
`environment.authBaseURL` setting, but the current config does not export that
property. Schema specs validate selected JSON responses with AJV.

### 6.3 Low-level database flow

```mermaid
flowchart LR
    Test[Database test] --> Gate{DATABASE_URL set?}
    Gate -->|No| Skip[Playwright skips test]
    Gate -->|Yes| Utility[dbUtils query()]
    Utility --> Pool[Lazy PostgreSQL pool]
    Pool --> DB[(PostgreSQL)]
    DB --> Result[SELECT 1 result]
    Test --> Close[closeDatabase()]
```

The pool is created on first query and closed by the database test in a
`finally` block. The utility expects `DATABASE_URL`, which is not currently
provided by the active profile config.

## 7. Framework Design

### 7.1 Design responsibilities

| Component | Responsibility |
| --- | --- |
| `config/environment.ts` | Reads `TEST_ENV` (default `qa`), loads `env/.env.<environment>`, and exports `BASE_URL`, `API_TOKEN`, and database host fields. |
| `test-data/` | Holds reusable JSON inputs for login and user tests. |
| `schemas/` | Defines response contracts for user and login examples. |
| `utils/apiUtils.ts` | Provides typed GET/POST helpers and expected-status validation. |
| `utils/authUtils.ts` | Logs in to the configured auth service and validates that an access token is present. |
| `utils/dbUtils.ts` | Creates a lazy PostgreSQL pool and exposes query and close functions. |
| `tests/` | Groups scenarios by API testing concern. |
| `playwright.config.ts` | Configures test discovery, parallel execution, one retry, reporters, and a global bearer authorization header from `API_TOKEN`. |

### 7.2 Environment variables

`config/environment.ts` selects a profile using `TEST_ENV` and then loads
`env/.env.<environment>`. The selector defaults to `qa` and accepts lowercase
`dev`, `qa`, `sit`, or `uat`. The `test:dev`, `test:qa`, `test:sit`, and
`test:uat` scripts set `TEST_ENV`. Shell/CI variables already set before the
command take precedence over values loaded from the profile. The root `.env`
is not loaded by the current config.

| Target environment | Configuration |
| --- | --- |
| Development (DEV) | `npm run test:dev` loads `env/.env.dev`. Its checked-in URL/token values are placeholders. |
| Quality Assurance (QA) | `npm run test:qa` loads `env/.env.qa`. Its checked-in URL/token values are placeholders. |
| System Integration Testing (SIT) | `npm run test:sit` loads `env/.env.sit`. Its checked-in URL/token values are placeholders. |
| User Acceptance Testing (UAT) | `npm run test:uat` loads `env/.env.uat`. Its checked-in URL/token values are placeholders. |

| Variable | Default / behavior |
| --- | --- |
| `TEST_ENV` | Selects profile; defaults to `qa`. Use lowercase `dev`, `qa`, `sit`, or `uat`. |
| `BASE_URL` | Required API endpoint loaded from the selected profile. |
| `API_TOKEN` | Bearer token added to every request by `playwright.config.ts`. |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | Loaded into the exported config object; database utility currently expects `DATABASE_URL` instead. |
| `AUTH_BASE_URL`, `AUTH_USERNAME`, `AUTH_PASSWORD` | Not present in the profile files or active exported config, but referenced by the auth helper/tests. |

The environment profile files contain example values only. Replace these with
valid endpoints. Supply real tokens through CI environment variables rather
than committing them to profile files.

### Current configuration gaps

- `npm run typecheck` currently fails: auth/database tests and helpers import an
  `environment` export that `config/environment.ts` does not provide, and
  `tests/config/environment.spec.ts` imports a missing `loadEnvironment`
  function.
- `utils/dbUtils.ts` requires `DATABASE_URL`, while the profile config exposes
  `DB_HOST`, `DB_PORT`, and `DB_NAME`.
- `utils/authUtils.ts` expects auth URL and credential settings that the active
  config does not export.

Never commit real credentials, tokens, or production data. Use your CI
platform's secret store for sensitive values.

### 7.3 Architecture Decision Records

These short ADRs record the current framework choices.

#### ADR-001: Use Playwright Test for API automation

- **Status:** Accepted
- **Decision:** Use Playwright Test and `APIRequestContext` for requests, test
  lifecycle, retries, assertions, and reports.
- **Reason:** It provides a single runner for API tests without requiring
  browser automation.
- **Consequence:** The test suite follows Playwright conventions; these API
  tests do not require browser installation.

#### ADR-002: Configure endpoints using environment variables

- **Status:** Accepted
- **Decision:** Select a profile with `TEST_ENV` and load its
  `env/.env.<environment>` file.
- **Reason:** Users and CI can target other environments without changing test
  code.
- **Consequence:** The checked-in profile endpoints and tokens are placeholders
  and must be replaced with valid environment-specific values.

#### ADR-003: Validate selected responses with JSON Schema

- **Status:** Accepted
- **Decision:** Store schemas as JSON and validate selected responses with AJV.
- **Reason:** Response contracts remain readable and reusable.
- **Consequence:** Schemas complement scenario assertions and must be maintained
  when API contracts change.

#### ADR-004: Keep database verification optional

- **Status:** Accepted
- **Decision:** Use a lazy PostgreSQL pool and skip the smoke test when a
  database connection is not configured.
- **Reason:** API tests can run without provisioning a database.
- **Consequence:** The utility expects `DATABASE_URL`; profile host fields are
  not currently connected to it.

### 7.4 Trade-off analysis

| Choice | Benefit | Cost / mitigation |
| --- | --- | --- |
| Profile-based endpoint configuration | Allows the same suite to select a DEV, QA, SIT, or UAT profile. | The checked-in host/token values are placeholders; configure working endpoints and secrets before execution. |
| Parallel test execution | Reduces feedback time for independent checks. | Tests must not rely on order or shared mutable state. |
| Small shared helpers | Reuses common request and authentication behavior without hiding scenarios. | Helpers are intentionally narrow; extract more only when behavior is repeated and stable. |
| JSON fixtures and schemas | Inputs and contract expectations are easy to review. | Update them alongside intentional API contract changes. |
| Optional database smoke test | Demonstrates database wiring without making PostgreSQL mandatory. | It does not validate application persistence or API-to-database consistency. |

## 8. Prerequisites

- Node.js LTS and npm.
- Git to clone the repository.
- PostgreSQL only if running the optional database test.
- Visual Studio Code is optional.

Browser installation is not needed for the current API-only tests.

## 9. Installation

Clone the repository and change into its directory:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd playwright-api-framework
npm install
```

Edit the selected `env/.env.<environment>` file or inject variables through
your shell/CI environment. The active config does not load the root `.env`.
`npx playwright install` is not required for these API-only tests.

## 10. Execution Strategy

### Run tests

```bash
# All tests
npm test

# All API tests under tests/
npm run test:api

# Authentication tests
npm run test:auth

# Negative tests
npm run test:negative

# One test file
npx playwright test tests/rest-api/user.api.spec.ts

# Filter tests by title
npx playwright test --grep "schema"

# Type-check the project
npm run typecheck

# Run all tests in a selected environment
npm run test:dev
npm run test:qa
npm run test:sit
npm run test:uat
```

Environment scripts set `TEST_ENV`; `config/environment.ts` loads the matching
file from `env/`. Existing shell/CI variables override dotenv values. With plain
`npm test`, `TEST_ENV` defaults to `qa`. To run headed mode where applicable,
use `npx playwright test --headed`; the current examples are API tests and do
not open a browser UI.

The project currently has type-check errors caused by mismatched environment
exports. Resolve the [configuration gaps](#current-configuration-gaps) before
expecting the full test suite to run successfully.

### CI and execution behavior

- Specs are discovered under `tests/` and run fully parallel by default.
- The current Playwright configuration retries failed tests once in all
  environments.
- The database test is intended to skip unless `DATABASE_URL` is configured,
  but its current configuration import is not type-correct.
- Run the same suite against DEV, QA, SIT, or UAT by selecting `TEST_ENV` and
  configuring that profile's values in `env/.env.<environment>` or the process
  environment. For reliable CI, use valid endpoints and avoid shared mutable
  service state.

## 11. Reporting

The Playwright configuration enables the list reporter and HTML reporter.
Open the generated HTML report with:

```bash
npm run report
# Equivalent:
npx playwright show-report
```

Playwright reports test outcomes, skipped tests, durations, and failure
details.

## 12. Test Coverage

| Module | Current sample coverage | Not currently covered |
| --- | --- | --- |
| REST API | GET and POST examples; status and selected response-body assertions | PUT, PATCH, DELETE, comprehensive header checks |
| Authentication | Login and access-token presence | Basic auth, invalid/missing/expired token matrix |
| Authorization | Bearer token access to current-user endpoint | RBAC and role-specific resource permissions |
| Schema | User and login response validation with AJV | Full endpoint contract coverage |
| Request chaining | User list to user detail lookup | Create/update/delete end-to-end workflow |
| Data-driven | Multiple user fixtures | Broad positive/negative data matrix |
| Negative testing | Unknown user returns not found | Invalid payloads, duplicate records, invalid methods |
| Database | PostgreSQL connection and `SELECT 1` | API-vs-database comparison and data integrity checks |

## 13. CI/CD Integration

The tests can be run from GitHub Actions, Jenkins, Azure DevOps, or another CI
runner using Node.js and npm. No CI workflow is currently included. A pipeline
should install dependencies, configure environment variables through its secret
store, run `npm test`, and publish the Playwright HTML report as an artifact.
Use controlled test endpoints rather than depending on public demo services for
release gates.

## 14. Coding Standards

- Keep TypeScript strict type checking enabled and avoid broad type casts.
- Keep each spec focused on a scenario and in its relevant `tests/` category.
- Prefer Playwright's provided `request` fixture and async/await for HTTP work.
- Use typed request and response shapes where they clarify the contract.
- Store reusable static inputs in `test-data/` and schemas in `schemas/`.
- Keep shared helpers small and explicit; keep scenario-specific assertions in
  the test.
- Avoid order-dependent tests and shared mutable state.
- Do not commit credentials, tokens, or production data.

## 15. Maintenance Strategy

1. Review and update Playwright, TypeScript, AJV, and PostgreSQL driver
   dependencies; update the lockfile with dependency changes.
2. Run the affected spec after a test change. Run the full suite after changes
   to shared configuration or helpers.
3. Keep fixtures and schemas synchronized with intentional API contract changes.
4. Prefer controlled test environments for CI and store credentials in CI
   secrets.
5. Investigate flaky tests rather than using retries to mask nondeterminism.
6. Keep database tests isolated, close pools after use, and never run
   data-changing tests against production.

## 16. Best Practices

- Page-independent API automation architecture.
- Centralized environment configuration.
- Reusable utility methods and external test data.
- Schema validation for representative responses.
- Meaningful test names and repeatable scenarios.
- Database connection cleanup.
- Secure credential management and execution reporting.

## 17. Future Enhancements

Potential additions, not currently implemented, include:

- PUT, PATCH, DELETE, and complete API CRUD workflows.
- Broader authentication scenarios, including OAuth 2.0 and token failures.
- Role-based authorization and permission matrices.
- More boundary and invalid-payload scenarios.
- API-to-database comparison and data integrity checks.
- OpenAPI/Swagger contract validation.
- API performance testing and coverage metrics.
- Docker-based execution, Allure reporting, and a checked-in CI pipeline.

## 18. Author

**Maintainer:** Add maintainer name or profile

**Project:** Playwright API Automation Framework

**Technology:** Playwright Test, TypeScript, and Node.js

**GitHub:** <YOUR_GITHUB_PROFILE_URL>

## 19. Conclusion

This project provides a runnable starting point for API automation with
Playwright and TypeScript. It demonstrates REST requests, authentication,
authorization, schema validation, request chaining, data-driven tests, negative
testing, optional database connectivity, and HTML reporting. The coverage table
distinguishes the implemented examples from capabilities that can be added as
the framework grows.
