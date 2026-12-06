# Architecture

This document describes how the framework is organized internally and how a single test flows through
the different layers.

## Design principles

1. **Separation of concerns** — feature suites describe *what* to verify; the shared core decides *how*.
2. **Single source of truth** — endpoints, configuration, schemas and logging live in one place.
3. **Isolation by default** — every test owns and destroys its own data.
4. **Observable by default** — every request and every assertion produces structured evidence.
5. **CI-first** — parallel shards, fail-fast and reports are first-class citizens.

## Layers

```mermaid
flowchart TB
    subgraph Feature["Feature suites (tests/)"]
        Cards
        Checklists
        CustomFields["Custom Fields"]
        Lists
        Members
        Unit
    end

    subgraph Support["Support layer (shared/support)"]
        Setup["setup.js"]
        Hooks["hooks.js / useTempBoard"]
        Helpers["helpers.js"]
        SchemaValidator["schema-validator.js"]
    end

    subgraph Core["Core layer (shared/core, shared/api)"]
        Config["config.js"]
        Constants["constants.js"]
        Logger["logger.js"]
        Schemas["schemas.js"]
        Endpoints["endpoints.js"]
        RequestManager["request-manager.js"]
    end

    subgraph Report["Reporting (shared/reporters)"]
        FileReporter["file-reporter.js"]
        HtmlReporter["html-reporter.js"]
    end

    Trello[("Trello REST API")]

    Feature --> Support
    Feature --> Core
    Support --> Core
    Core --> Trello
    Feature --> Report
```

## Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Test
    participant Hook as useTempBoard
    participant RM as RequestManager
    participant API as Trello API
    participant Validator as Schema Validator
    participant Logger

    Test->>Hook: create temporary board
    Hook->>RM: POST /boards
    RM->>Logger: log request (method, path, status)
    RM->>API: HTTP request
    API-->>RM: response
    RM-->>Hook: board context
    Hook-->>Test: { boardId, boardName }

    Test->>RM: action under test
    RM->>API: HTTP request
    API-->>RM: response
    Test->>Validator: assertSchema(schema, body)
    Validator-->>Test: soft assertions
    Test->>RM: read-back
    RM->>API: HTTP request
    API-->>RM: response

    Test->>Hook: afterAll cleanup
    Hook->>RM: DELETE /boards/{id}
```

## Test data isolation

`useTempBoard(testId, prefix)` is the backbone of safe parallel execution:

- It creates a board whose name includes the test identifier and a unique prefix.
- It exposes `boardId` and `boardName` to the test body.
- It registers an `afterAll` cleanup that deletes the board **even when the test fails**.

Because every scenario starts from its own board, two shards can run simultaneously without sharing
cards, lists or checklists. Members tests use member-scoped resources (stars and backgrounds) with
their own identifiers and assertions by ID, never by global counts.

## Schema validation

Schemas are defined with **Zod 4** in `shared/core/schemas.js`. The validator wraps them:

| Helper | Use case |
|---|---|
| `assertSchema(schema, value, label)` | Validate one object. |
| `assertSchemaArray(schema, values, label)` | Validate every element of an array. |
| `assertSchemaInvalid(schema, value, label)` | Assert that a value is rejected (negative cases). |

All helpers use `expect.soft`, so a contract mismatch accumulates every Zod issue and fails the test
at the end, while the rest of the assertions still run. A CI guard rejects direct `safeParse` usage in
feature tests to keep validation centralized.

## Resilient HTTP

`RequestManager` is a singleton around [`ky`](https://github.com/sindresorhus/ky):

- one authenticated client (API key + token) and one anonymous client for negative cases,
- request timeout,
- retry with exponential backoff **only** for HTTP `429`, honoring `Retry-After`,
- structured logging of method, path, status, duration and auth mode.

## Reporting

Every run produces:

- a **JSON Lines** log (`logs/test-run.log`) written by `shared/core/logger.js`,
- a **custom file reporter** and a **self-contained HTML report**,
- **JUnit XML** and **JSON** results from Vitest,
- **Allure** results for interactive history.

## Extending the framework

To add a new feature module:

1. Create `tests/<feature>/`.
2. Add endpoints to `shared/api/endpoints.js`.
3. Add Zod schemas to `shared/core/schemas.js`.
4. Use `useTempBoard`, `assertSchema` and the existing helpers.
5. Tag the scenarios (`smoke`, `regression`, `functional`, `negative`, `acceptance`).
6. Add unit tests for any new shared logic.
