# Playwright API Automation Framework

## 1. Overview

This is a modular API test framework built with Playwright Test, TypeScript, and
Node.js. It supports DEV, QA, SIT, and UAT profiles and includes reusable API
clients, authentication strategies, request construction, data factories,
schema validation, request chaining, CI sharding, and HTML reporting.

The DEV profile uses JSONPlaceholder and DummyJSON for runnable examples. The
QA, SIT, and UAT endpoint values are examples and must be replaced with real
service URLs before those profiles are run.

## 2. Objectives

- Verify REST API behavior and HTTP responses.
- Exercise bearer-token authentication and authorization.
- Validate selected responses against JSON Schemas.
- Demonstrate request chaining, reusable fixtures, and data-driven tests.
- Exercise a negative API scenario and an optional PostgreSQL check.
- Run tests in parallel and across GitHub Actions shards.
- Publish Playwright HTML reports with request logs and retry traces.

## 3. Technology Stack

| Technology | Purpose |
| --- | --- |
| Playwright Test | API request context, test runner, retries, parallelism, sharding, and HTML reports |
| TypeScript | Test, client, and utility implementation |
| Node.js | Runtime |
| AJV and ajv-formats | JSON Schema validation |
| PostgreSQL and `pg` | Optional database check |
| dotenv | Profile and local environment configuration |
| cross-env | Cross-platform environment-specific npm scripts |
| GitHub Actions | CI execution and shard matrix |

## 4. Project Structure

```text
playwright-api-framework/
├── .github/
│   └── workflows/
│       └── api-tests.yml
├── config/
│   └── environment.ts
├── env/
│   ├── .env.dev
│   ├── .env.qa
│   ├── .env.sit
│   └── .env.uat
├── test-data/
│   ├── testData.json
│   └── users.json
├── schemas/
│   ├── login.schema.json
│   └── user.schema.json
├── utils/
│   ├── apiUtils.ts
│   ├── authStrategies.ts
│   ├── authUtils.ts
│   ├── dbUtils.ts
│   ├── userFactory.ts
│   └── usersApi.ts
├── tests/
│   ├── authentication/
│   ├── authorization/
│   ├── config/
│   ├── data-driven/
│   ├── database/
│   ├── fixtures/
│   ├── negative/
│   ├── request-chaining/
│   ├── rest-api/
│   ├── schema-validation/
│   └── utils/
├── package.json
├── package-lock.json
├── playwright.config.ts
└── tsconfig.json
```

The profile files contain endpoints and non-secret settings. Keep tokens,
passwords, and database credentials in the ignored root `.env` or CI secrets;
do not commit secrets to the profile files.

## 5. Framework Design and Patterns

### Modular API clients

`UsersApi` encapsulates user resource routes and operations, while `ApiClient`
centralizes Playwright requests, response status logging, and request handling.
Tests use a shared fixture that attaches sanitized request metadata to the
Playwright report.

### Patterns in use

| Pattern | Framework use |
| --- | --- |
| API resource client | `UsersApi` groups user endpoints and behavior. This is the API equivalent of encapsulating UI operations; a browser Page Object Model is not applicable to this API-only project. |
| Factory | `createUser()` produces unique, overrideable user payloads for test setup. |
| Strategy | `AuthStrategy` selects bearer-token headers or no-auth behavior from configuration. |
| Builder | `ApiRequestBuilder` assembles request headers, query parameters, and body. |

The framework uses JSON fixtures alongside the user factory: static reference
data remains in `test-data/`, while generated data is used for create scenarios.

## 6. Current Test Coverage

| Area | Implemented examples | Not currently covered |
| --- | --- | --- |
| REST API | GET and POST, status and selected body assertions | PUT, PATCH, DELETE, full CRUD |
| Authentication | Login and access-token validation | OAuth, Basic auth, expiry and invalid-token matrix |
| Authorization | Bearer token access to the current-user endpoint | RBAC and role/permission matrix |
| Schema | User and login JSON Schema checks | Full API contract coverage |
| Request chaining | User list to user detail lookup | Create/update/delete workflow |
| Data-driven | Multiple user fixtures | Broad boundary and negative data matrix |
| Negative | Unknown user ID returns not found | Invalid payload and duplicate-record cases |
| Database | Optional PostgreSQL `SELECT 1` connectivity check | API/database comparison and persistence assertions |

## 7. Architecture

### 7.1 High-level architecture

```mermaid
flowchart TD
    Dev[Developer or pull request] --> GH[GitHub Actions]
    GH --> Shards[Two Playwright shards]
    Dev --> Runner[Local npm scripts]
    Shards --> Runner
    Runner --> Config[Environment profile config]
    Config --> Tests[Test suites]
    Tests --> Clients[API clients and request builder]
    Tests --> Fixtures[JSON fixtures and data factory]
    Clients --> Services[REST and authentication APIs]
    Tests -. optional .-> DB[(PostgreSQL)]
    Runner --> Report[HTML report and request logs]
    Runner --> Trace[Trace on first retry]
```

### 7.2 API request flow

```mermaid
sequenceDiagram
    participant T as Test
    participant F as API fixture
    participant C as API client
    participant B as Request builder
    participant S as Auth strategy
    participant P as Playwright APIRequestContext
    participant A as API
    T->>F: Request API client
    T->>C: Call resource operation
    C->>B: Build request options
    C->>P: Send request
    P->>A: HTTP request
    A-->>P: Status and response
    P-->>C: APIResponse
    C->>F: Record method, path, status, duration
    F-->>T: Attach sanitized request log to report
```

The auth strategy supplies default request headers. Tests can override headers
for an individual request, such as when using a token returned by login.
Request logs intentionally exclude headers, tokens, and bodies.

### 7.3 Optional database flow

```mermaid
flowchart LR
    Test[Database test] --> Gate{Database URL resolved?}
    Gate -->|No| Skip[Skip database test]
    Gate -->|Yes| Pool[Lazy PostgreSQL pool]
    Pool --> DB[(PostgreSQL)]
    DB --> Query[SELECT 1]
    Test --> Close[Close pool in finally]
```

The database test is skipped unless configuration resolves a connection URL.
`DATABASE_URL` can be supplied directly, or assembled from host, port, database,
user, and password values.

## 8. Environment Configuration and Secrets

`TEST_ENV` selects a profile. Its default is `qa`; supported values are `dev`,
`qa`, `sit`, and `uat`. The selected `env/.env.<environment>` file is merged
with the optional root `.env` and the process environment. For matching
variables, process/CI values override profile values. The package scripts set
the selector for each profile.

| Setting | Purpose |
| --- | --- |
| `BASE_URL` / `<ENV>_BASE_URL` | API endpoint. Profile files use `BASE_URL`; CI overrides for QA/SIT/UAT should use names such as `QA_BASE_URL`. DEV defaults to JSONPlaceholder if unset. |
| `AUTH_BASE_URL` / `<ENV>_AUTH_BASE_URL` | Authentication endpoint. Profile files use `AUTH_BASE_URL`; DEV defaults to DummyJSON. |
| `API_TOKEN` / `<ENV>_API_TOKEN` | Optional bearer token added to default request headers. |
| `AUTH_USERNAME`, `AUTH_PASSWORD` | DEV uses the sample fixture if unset. Other profiles should provide prefixed values such as `QA_AUTH_USERNAME` and `QA_AUTH_PASSWORD`. |
| `DATABASE_URL` / `<ENV>_DATABASE_URL` | Optional direct PostgreSQL connection string; use a profile-specific variable outside DEV. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Alternative PostgreSQL settings; use the matching `<ENV>_` prefix for process/CI overrides outside DEV. |
| `CI` | Enables two retries and prevents accidental focused-only tests in CI. |

The root `.env` is git-ignored and loaded as a local override. Profile files are
tracked examples; they currently use placeholder QA/SIT/UAT URLs. Replace those
URLs before running the corresponding suites. Real credentials should be
provided via the ignored `.env` locally or GitHub Actions secrets, not committed
to profile files.

## 9. Execution Strategy

Install dependencies and type-check:

```bash
npm ci
npm run typecheck
```

Run all tests in a chosen profile:

```bash
npm run test:dev
npm run test:qa
npm run test:sit
npm run test:uat
```

Other useful commands:

```bash
npm test
npm run test:api
npm run test:auth
npm run test:negative
npx playwright test tests/rest-api/user.api.spec.ts
npx playwright test --grep "schema"
npm run report
```

`npm test` uses the default QA profile. Configure its placeholder endpoints
before running it. The DEV profile is configured for the public demo APIs.

### Parallel execution and sharding

Playwright runs independent tests in parallel. In CI, the config retries failed
tests twice; local runs do not retry. To run a shard locally:

```bash
npm test -- --shard=1/2
npm test -- --shard=2/2
```

GitHub Actions runs a two-shard matrix. When a test passes after a retry,
Playwright reports it as flaky, making retry-assisted failures visible rather
than silently treating them as ordinary passes.

## 10. CI/CD

The workflow at `.github/workflows/api-tests.yml` runs on pushes, pull requests,
and manual dispatch. It installs dependencies, type-checks, runs two Playwright
shards against DEV, and uploads a separate HTML report artifact for each shard.
An optional `API_TOKEN` is read from the GitHub Actions secret of the same name.

GitHub Actions is configured. Jenkins is not configured. Docker/container
execution was intentionally not added.

## 11. Reporting and Observability

- **HTML and list reports:** Playwright's built-in reporters are enabled.
- **Request logs:** API tests using the shared fixture attach method, path,
  status, and elapsed time to the HTML report. Sensitive headers and bodies are
  not logged.
- **Traces:** Playwright collects a trace on the first retry.
- **Flaky test visibility:** CI retries failed tests twice; tests passing on
  retry are reported as flaky.
- **Screenshots:** Not applicable to this API-only framework; there is no
  browser page to capture.
- **Allure:** Not configured; the selected reporting stack is Playwright HTML.

Open the report with:

```bash
npm run report
```

## 12. Architecture Decision Records

### ADR-001: Use Playwright Test for API automation

- **Status:** Accepted
- **Decision:** Use Playwright's API request context and runner for requests,
  test lifecycle, parallel execution, retries, and reporting.
- **Reason:** A browser is not required for API coverage.

### ADR-002: Use resource clients and API patterns

- **Status:** Accepted
- **Decision:** Encapsulate resource routes in API clients and use small
  factory, strategy, and builder helpers.
- **Reason:** Reuse common behavior without introducing UI-only abstractions.

### ADR-003: Select environments through profiles

- **Status:** Accepted
- **Decision:** Keep DEV, QA, SIT, and UAT settings in separate dotenv files.
- **Reason:** The same suite can target each environment without test-code
  changes.
- **Consequence:** Profile URLs must be managed and secrets must stay outside
  tracked profile files.

### ADR-004: Prefer built-in HTML reporting

- **Status:** Accepted
- **Decision:** Use Playwright's list and HTML reporters, with request log
  attachments and retry traces.
- **Reason:** Avoid an additional reporting dependency while providing useful
  failure diagnostics.

## 13. Trade-off Analysis

| Choice | Benefit | Cost / mitigation |
| --- | --- | --- |
| API resource clients instead of POM | Matches an API-only project and keeps endpoint operations discoverable. | Does not provide UI page modeling if browser tests are added later. |
| JSON fixtures plus a factory | Supports stable reference cases and unique create payloads. | Keep fixtures aligned with API contracts; avoid using real customer data. |
| Parallel tests and two CI shards | Speeds feedback and enables distributed CI execution. | Tests must remain isolated; public demo services can still rate-limit or change. |
| HTML reporting and lightweight logs | No Allure setup; reports include useful request metadata. | No centralized report history unless CI artifacts are retained or aggregated. |
| Environment profiles | Clear separation across DEV/QA/SIT/UAT. | Non-DEV example URLs are placeholders and must be replaced before execution. |

## 14. Coding Standards

- Keep strict TypeScript checking clean with `npm run typecheck`.
- Use `UsersApi` or another resource client for endpoint-specific operations.
- Keep shared helpers small; leave scenario-specific assertions in tests.
- Use the request builder for per-request options and auth strategies for
  authorization headers.
- Keep static test data in JSON and use factories for generated records.
- Never log authorization headers, secrets, or sensitive payloads.
- Keep tests isolated so parallel and sharded execution is safe.

### TypeScript configuration

`tsconfig.json` targets ES2022 and uses CommonJS with Node module resolution.
Strict type checking is enabled, JSON imports are supported for test fixtures,
and casing consistency is enforced. TypeScript checking covers `config/`,
`utils/`, `tests/`, and `playwright.config.ts`; `npm run typecheck` runs this
check without generating build output. Library declaration files are skipped
to keep checks focused on project code.

## 15. Maintenance Strategy

1. Update Playwright, TypeScript, dotenv, AJV, and PostgreSQL dependencies with
   the lockfile.
2. Run `npm run typecheck` and the affected test; run `npm run test:dev` after
   changes to shared request/configuration code.
3. Keep schemas and fixtures synchronized with intentional API contract
   changes.
4. Replace placeholder URLs in the profile files before enabling a non-DEV
   profile in CI.
5. Investigate tests that pass only after retries; do not use retries to mask
   nondeterministic behavior.
6. Keep database credentials in secrets and close pools after database tests.

## 16. Future Enhancements

- Add PUT, PATCH, DELETE, and broader API contract coverage.
- Add OpenAPI validation, performance checks, and deeper database assertions.
- Add Jenkins or Docker execution if required by deployment workflows.
- Add Allure only if centralized reporting requirements outgrow Playwright HTML.
- Add browser screenshots only if the project gains UI tests.

## 17. Author

**Maintainer:** Add maintainer name or profile

**Project:** Playwright API Automation Framework

**Technology:** Playwright Test, TypeScript, and Node.js

## 18. Conclusion

The framework now includes reusable API clients, Factory/Strategy/Builder
patterns, four environment profiles, parallel and sharded execution, GitHub
Actions CI, secure secret injection, retry traces, sanitized request logs, and
Playwright HTML reports. A conventional browser POM, Docker, Jenkins, Allure,
and screenshots are intentionally not part of this API-only setup.
