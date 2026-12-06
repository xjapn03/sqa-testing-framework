# Trello API Testing Framework

> A production-grade API test automation framework for the **Trello REST API**, built with **Vitest**, **Zod** and a CI-first workflow.

[![CI](https://github.com/xjapn03/sqa-testing-framework/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/xjapn03/sqa-testing-framework/actions/workflows/ci.yml)
[![CodeQL](https://github.com/xjapn03/sqa-testing-framework/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/xjapn03/sqa-testing-framework/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)](https://zod.dev/)
[![ESLint](https://img.shields.io/badge/ESLint-10-4B32C3?logo=eslint&logoColor=white)](https://eslint.org/)
[![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](https://github.com/features/actions)
[![Trello](https://img.shields.io/badge/Trello-REST_API-0052CC?logo=trello&logoColor=white)](https://developer.atlassian.com/cloud/trello/rest/)
[![Tests](https://img.shields.io/badge/tests-104-brightgreen)](#8-test-design)
[![Coverage](https://img.shields.io/badge/statement_coverage-92%25-brightgreen)](#92-code-coverage)
[![Allure](https://img.shields.io/badge/Allure-Report-FF6C37)](#10-reports--artifacts)

A modular, feature-based **API testing framework** that exercises the real Trello REST API end to end.
It combines contract validation, resilient HTTP handling, isolated test data, rich reporting and a
CI pipeline that can run in **parallel shards** and **fail fast**.

Built as a collaborative capstone project by a five-person QA engineering team at **Jala University**.

---

## Table of contents

1. [Overview](#1-overview)
2. [Key features](#2-key-features)
3. [Architecture](#3-architecture)
4. [Project structure](#4-project-structure)
5. [Tech stack](#5-tech-stack)
6. [Getting started](#6-getting-started)
7. [Running the tests](#7-running-the-tests)
8. [Test design](#8-test-design)
9. [Coverage](#9-coverage)
10. [Reports & artifacts](#10-reports--artifacts)
11. [CI/CD](#11-cicd)
12. [Team & module ownership](#12-team--module-ownership)
13. [Contributing](#13-contributing)
14. [License](#14-license)

---

## 1. Overview

This repository contains an end-to-end **API automation framework** for five Trello resources:

| Resource | HTTP surface exercised |
|---|---|
| **Cards** | create, read, update, move, copy, delete, labels, members, comments |
| **Checklists** | create, rename, delete, check-items CRUD, state transitions |
| **Custom Fields** | text/list fields, options, values on cards, negative cases |
| **Lists** | create, rename, archive, move, reorder, archive-all-cards |
| **Members** | profile, board stars, boards, backgrounds, filters |

Each scenario performs **real HTTP requests** against the Trello API, validates the status code, the
response body and the JSON schema, and in most cases performs a **read-back** to confirm the resource
reached the expected state. No service is mocked: the suite validates the real contract.

The framework is designed around four principles:

- **Modularity** — feature folders, a shared core, and no duplicated HTTP or validation logic.
- **Isolation** — every test creates and destroys its own temporary board, so tests can run in parallel.
- **Observability** — structured logging, JUnit/JSON/HTML reports and Allure results on every run.
- **CI-first** — lint, unit tests, coverage, parallel shards and fail-fast are wired into pipelines.

---

## 2. Key features

- ✅ **Feature-based suites** — `cards`, `checklists`, `custom-fields`, `lists`, `members`.
- ✅ **Tagged test selection** — `smoke`, `regression`, `functional`, `negative`, `acceptance`, `unit`.
- ✅ **Resilient HTTP client** — a `RequestManager` singleton with retry + exponential backoff for `429`.
- ✅ **Schema validation with soft assertions** — Zod schemas report **all** contract mismatches in one run.
- ✅ **Automatic data isolation** — `useTempBoard()` creates a unique board per test and always cleans it up.
- ✅ **Multi-format reporting** — JUnit XML, JSON, custom HTML and Allure.
- ✅ **Code coverage** — V8 provider with text, HTML, `cobertura` and `json-summary` reporters.
- ✅ **Operation coverage** — reproducible API-surface coverage from the official Trello collection.
- ✅ **Fail-fast** — stop on the first failure, and disable it with a single environment variable.
- ✅ **Parallel execution** — deterministic 2-shard execution for CI.
- ✅ **Quality gates** — ESLint, empty-test-file guard and a guard against bypassing the schema validator.

---

## 3. Architecture

The framework separates **test intent** (feature suites) from **infrastructure** (HTTP, validation,
fixtures, reporting). Feature suites only describe *what* to verify; the shared layer handles *how*.

```mermaid
flowchart LR
    subgraph Tests["Test suites"]
        C["Cards"]
        CL["Checklists"]
        CF["Custom Fields"]
        L["Lists"]
        M["Members"]
        U["Unit"]
    end

    subgraph Core["Shared core"]
        RM["RequestManager<br/>singleton + retry/backoff"]
        EP["Endpoints"]
        HK["Hooks<br/>useTempBoard"]
        HP["Helpers"]
        SV["Schema Validator<br/>soft assertions"]
        SC["Zod Schemas"]
        LG["Logger<br/>JSON Lines"]
    end

    subgraph Reporting["Reporting"]
        JU["JUnit XML"]
        JS["JSON"]
        HT["HTML"]
        AL["Allure"]
    end

    API[("Trello REST API")]

    Tests --> RM
    Tests --> SV
    Tests --> HK
    Tests --> HP
    SV --> SC
    RM --> EP
    RM --> LG
    RM --> API
    Tests --> Reporting
```

### 3.1 Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant T as Test
    participant H as Hooks
    participant RM as RequestManager
    participant API as Trello API
    participant S as Schema Validator

    T->>H: useTempBoard(testId, prefix)
    H->>RM: POST /boards
    RM->>API: create temporary board
    API-->>RM: 200 + body
    RM-->>H: response
    H-->>T: board context

    T->>RM: POST /cards
    RM->>API: create card
    API-->>RM: 200 + body
    T->>S: assertSchema(cardSchema, body)
    S-->>T: soft assertions (all issues)

    T->>RM: DELETE /boards/{id}
    RM->>API: cleanup
```

### 3.2 Layer responsibilities

| Layer | Responsibility |
|---|---|
| `shared/api` | HTTP client (`RequestManager`) and the endpoint catalogue (`endpoints.js`). |
| `shared/core` | Configuration, constants, structured logger and Zod schemas. |
| `shared/support` | Test setup, lifecycle hooks, helpers and the schema validator. |
| `shared/fixtures` | Deterministic test data factories. |
| `shared/reporters` | Custom file and HTML reporters. |
| `tests/<feature>` | End-to-end scenarios per Trello resource. |
| `tests/unit` | Unit tests for the framework itself (no network). |
| `scripts` | Coverage, sharding, result merging and fail-fast demo. |

---

## 4. Project structure

```text
.
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # lint + unit tests + coverage
│   │   ├── integration.yml        # manual end-to-end run with secrets
│   │   └── codeql.yml             # static security analysis
│   ├── dependabot.yml
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── architecture.md            # deeper architecture notes
│   ├── ci-cd.md                   # pipeline and secrets guide
│   └── coverage/
│       ├── operations.json        # Trello operation inventory
│       └── README.md              # operation-coverage methodology
├── scripts/
│   ├── api-coverage.js            # API operation coverage
│   ├── ct-summary.js              # continuous-testing summary
│   ├── demo-fail-fast.js          # reproducible fail-fast demo
│   ├── merge-results.js           # shard result consolidation
│   └── shard.js                   # CI shard normalization
├── shared/
│   ├── api/                       # RequestManager + endpoints
│   ├── core/                      # config, constants, logger, schemas
│   ├── fixtures/                  # test data
│   ├── reporters/                 # HTML + file reporters
│   └── support/                   # setup, hooks, helpers, schema validator
├── tests/
│   ├── cards/                     # 10 scenarios
│   ├── checklists/                # 10 scenarios
│   ├── custom-fields/             # 10 scenarios
│   ├── lists/                     # 10 scenarios
│   ├── members/                   # 10 scenarios
│   └── unit/                      # 9 unit test files
├── .editorconfig
├── .env.example
├── .nvmrc
├── eslint.config.js
├── package.json
├── package-lock.json
└── vitest.config.js
```

---

## 5. Tech stack

| Category | Technology |
|---|---|
| **Runtime** | ![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black) |
| **Test runner** | ![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white) |
| **Contract validation** | ![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white) |
| **HTTP client** | ![ky](https://img.shields.io/badge/ky-HTTP_client-FFB000) |
| **Static analysis** | ![ESLint](https://img.shields.io/badge/ESLint-10-4B32C3?logo=eslint&logoColor=white) |
| **Reporting** | ![JUnit](https://img.shields.io/badge/JUnit-XML-25A162?logo=junit5&logoColor=white) JSON · HTML · ![Allure](https://img.shields.io/badge/Allure-Report-FF6C37) |
| **CI/CD** | ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI-2088FF?logo=githubactions&logoColor=white) ![CodeQL](https://img.shields.io/badge/CodeQL-Security-000000?logo=github&logoColor=white) |
| **Target API** | ![Trello](https://img.shields.io/badge/Trello-REST_API-0052CC?logo=trello&logoColor=white) |

---

## 6. Getting started

### 6.1 Prerequisites

- **Node.js 24** (see [`.nvmrc`](.nvmrc)).
- A **Trello account** with an API key and token:
  <https://trello.com/power-ups/admin> → *API key* → *Token*.
- Internet access (the integration suite calls the real Trello API).

### 6.2 Installation

```bash
git clone git@github.com:xjapn03/sqa-testing-framework.git
cd sqa-testing-framework
npm ci
cp .env.example .env
```

Edit `.env` with your credentials:

```dotenv
TRELLO_BASE_URL=https://api.trello.com/1
TRELLO_KEY=your_api_key
TRELLO_TOKEN=your_token
TRELLO_ID_MEMBER=me
```

### 6.3 Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `TRELLO_KEY` | ✅ | — | Trello API key. |
| `TRELLO_TOKEN` | ✅ | — | Trello API token. |
| `TRELLO_BASE_URL` | ❌ | `https://api.trello.com/1` | API base URL. |
| `TRELLO_ID_MEMBER` | ❌ | `me` | Member used by the Members suite. |
| `LOG_LEVEL` | ❌ | `info` | Logger level (`debug`, `info`, `warn`, `error`). |
| `LOG_FILE` | ❌ | `logs/test-run.log` | Structured JSON-lines log file. |
| `FAIL_FAST` | ❌ | `0` locally / `1` in CI | Stop on the first failure. |

> `.env` is git-ignored. Never commit real credentials.

---

## 7. Running the tests

| Command | What it runs |
|---|---|
| `npm test` | Full suite. |
| `npm run test:ci` | Full suite with JUnit, JSON, HTML and Allure reports. |
| `npm run test:unit` | Unit tests only (no network). |
| `npm run test:coverage` | Unit tests with V8 coverage. |
| `npm run test:cards` | Cards feature only. |
| `npm run test:checklists` | Checklists feature only. |
| `npm run test:customfields` | Custom Fields feature only. |
| `npm run test:lists` | Lists feature only. |
| `npm run test:members` | Members feature only. |
| `npm run test:smoke` | Tests tagged `smoke`. |
| `npm run test:regression` | Tests tagged `regression`. |
| `npm run test:functional` | Tests tagged `functional`. |
| `npm run test:negative` | Tests tagged `negative`. |
| `npm run test:acceptance` | Tests tagged `acceptance`. |
| `npm run test:failfast` | Full suite, stops at the first failure. |
| `npm run test:no-failfast` | Full suite, never stops early. |
| `npm run coverage:api` | API operation coverage (requires `--log`). |
| `npm run merge:results` | Consolidates shard JSON reports. |
| `npm run demo:failfast` | Reproducible fail-fast demonstration. |
| `npm run allure:generate` | Generates the Allure report from `allure-results/`. |
| `npm run allure:open` | Serves the Allure report locally. |
| `npm run lint` | ESLint over the repository. |

Examples:

```bash
# Run one feature
npm run test:members

# Run only the smoke subset
npm run test:smoke

# Generate coverage and serve the report
npm run test:coverage
npx http-server coverage -p 8080

# Compute API operation coverage from a run log
npm run coverage:api -- --log logs/test-run.log
```

---

## 8. Test design

### 8.1 Tags

Every scenario is tagged so the suite can be sliced without editing files:

`smoke` · `regression` · `functional` · `negative` · `acceptance` · `unit`

### 8.2 Schema validation with soft assertions

Schemas live in [`shared/core/schemas.js`](shared/core/schemas.js) and are validated through
[`shared/support/schema-validator.js`](shared/support/schema-validator.js):

```js
import { assertSchema, assertSchemaArray, assertSchemaInvalid } from "./shared/support/schema-validator.js";

assertSchema(cardSchema, body, "card");          // single object
assertSchemaArray(boardSchema, boards, "boards"); // array of objects
assertSchemaInvalid(cardSchema, text, "text");    // negative case
```

Why **soft** assertions? A contract mismatch usually affects several fields at once. A hard assertion
aborts the test at the first issue and hides the rest. Soft assertions accumulate **every** Zod issue
and mark the test as failed at the end, so one run reports the complete contract diff while the
remaining checks (status, business values, read-back) still execute.

### 8.3 Data isolation

Each test calls `useTempBoard(testId, prefix)`. The hook:

1. creates a uniquely named board,
2. exposes `boardId`/`boardName` to the test,
3. deletes the board in `afterAll`, **even if the test fails**.

This makes the suite safe for parallel execution: no two shards share a board, list, card or checklist.

### 8.4 Fail fast

Fail-fast is controlled by `FAIL_FAST`:

| Mode | Vitest | CI behavior |
|---|---|---|
| `FAIL_FAST=1` | `bail: 1` | Cancels the remaining shards and jobs. |
| `FAIL_FAST=0` | `bail: 0` | Runs every test and publishes the consolidated report. |

```bash
npm run demo:failfast   # proves bail=1 stops and bail=0 continues
```

### 8.5 Parallel execution

CI splits the suite into two deterministic shards. `scripts/shard.js` normalizes GitLab's 1-based
`CI_NODE_INDEX` into a Vitest `--shard=N/2` and a 0-based artifact suffix. Within a shard,
`fileParallelism: false` keeps the Trello rate limit under control.

---

## 9. Coverage

### 9.1 Operation coverage

The framework measures how much of the documented Trello API surface the suite exercises. It uses the
**operation coverage** metric from *Martin-Lopez et al.* — an operation is a unique `METHOD path` pair.

```bash
npm run coverage:api -- --log logs/test-run.log
```

The inventory in [`docs/coverage/operations.json`](docs/coverage/operations.json) contains the
operations for the supported resources (`boards`, `lists`, `cards`, `checklists`, `customFields`,
`members`, `labels`). See [`docs/coverage/README.md`](docs/coverage/README.md) for the methodology.

### 9.2 Code coverage

`npm run test:coverage` runs the unit suite with the V8 provider and publishes text, HTML, `cobertura`
and `json-summary` reports under `coverage/`.

---

## 10. Reports & artifacts

| Format | Location | Purpose |
|---|---|---|
| JUnit XML | `reports/junit.xml` | CI test-report ingestion. |
| JSON | `reports/results.json` | Machine-readable results and shard merging. |
| HTML | `reports/html/index.html` | Self-contained human-readable report. |
| Allure | `allure-report/index.html` | Interactive history and trends. |
| Log | `logs/test-run.log` | Structured JSON-lines execution log. |

Generate and open Allure locally:

```bash
npm run test:ci
npm run allure:generate
npm run allure:open
```

---

## 11. CI/CD

| Workflow | Trigger | What it does |
|---|---|---|
| **CI** | push / PR to `main` | ESLint, unit tests and coverage (no network). |
| **Integration** | manual (`workflow_dispatch`) | Full end-to-end suite against Trello using repository secrets. |
| **CodeQL** | push / PR / weekly | Static security analysis for JavaScript. |

To run the integration workflow, add these **repository secrets**
(*Settings → Secrets and variables → Actions*):

- `TRELLO_KEY`
- `TRELLO_TOKEN`
- `TRELLO_ID_MEMBER` (optional)

See [`docs/ci-cd.md`](docs/ci-cd.md) for the full pipeline guide.

---

## 12. Team & module ownership

This framework was built collaboratively by a five-person QA engineering team. Module ownership:

| Module | Owner | Scope |
|---|---|---|
| **Cards** | Maximo Testa | 10 end-to-end scenarios (CRUD, labels, members, comments, copy/move). |
| **Checklists** | Carla Mayoli Catari | 10 end-to-end scenarios (checklists and check-items lifecycle). |
| **Custom Fields** | Andreina Olivares | 10 end-to-end scenarios (text/list fields, options, card values). |
| **Lists** | Alejandra Valenzuela | 10 end-to-end scenarios (CRUD, archive, move, reorder). |
| **Members** | Juan Esteban Peraza | 10 end-to-end scenarios (profile, stars, boards, backgrounds). |
| **Core & infrastructure** | Juan Esteban Peraza | `RequestManager`, logger, hooks, helpers, Zod schemas, reporters, coverage, fail-fast, sharding and CI/CD. |
| **Unit tests for infrastructure** | Maximo Testa & Juan Esteban Peraza | `RequestManager`, endpoints, helpers, hooks, logger, schemas, schema-validator, shard, api-coverage. |

All members contributed to test design, peer review and documentation.

See [`CONTRIBUTORS.md`](CONTRIBUTORS.md) for the full list.

---

## 13. Contributing

1. Fork the repository and create a feature branch: `feat/<module>-<short-description>`.
2. Follow the existing structure: feature tests in `tests/<feature>`, shared logic in `shared/`.
3. Add or update tests and run `npm run lint`, `npm run test:unit` and `npm run test:<feature>`.
4. Open a pull request using the template and link the related issue.

Please do not commit `.env`, credentials, generated reports or `node_modules`.

---

## 14. License

Released under the [MIT License](LICENSE).

---

### Acknowledgements

Built as a collaborative Software Quality (SQA) capstone project at **Jala University**.
