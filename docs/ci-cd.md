# CI/CD

The project ships three GitHub Actions workflows plus Dependabot.

## Workflows

| Workflow | File | Trigger | Purpose |
|---|---|---|---|
| **CI** | `.github/workflows/ci.yml` | push / PR to `main` | ESLint, unit tests and coverage. Runs without network or real credentials. |
| **Integration tests** | `.github/workflows/integration.yml` | manual (`workflow_dispatch`) | Full end-to-end suite against the real Trello API. |
| **CodeQL** | `.github/workflows/codeql.yml` | push / PR / weekly | Static security analysis for JavaScript. |

```mermaid
flowchart LR
    PR["Push / Pull request"] --> CI["CI: lint + unit + coverage"]
    CI --> Gate{"Green?"}
    Gate -- Yes --> Merge["Ready to merge"]
    Gate -- No --> Fix["Fix and push again"]
    Manual["Manual dispatch"] --> Integration["Integration: Trello E2E"]
    Schedule["Weekly schedule"] --> CodeQL["CodeQL analysis"]
```

## Repository secrets

The integration workflow needs credentials configured under
**Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Required | Description |
|---|---|---|
| `TRELLO_KEY` | ✅ | Trello API key. |
| `TRELLO_TOKEN` | ✅ | Trello API token. |
| `TRELLO_ID_MEMBER` | ❌ | Member used by the Members suite (`me` by default). |

The workflow fails fast with a clear message if `TRELLO_KEY` or `TRELLO_TOKEN` is missing.

## Local equivalents

| CI job | Local command |
|---|---|
| Lint | `npm run lint -- --max-warnings=0` |
| Unit tests | `TRELLO_KEY=ci-dummy-key TRELLO_TOKEN=ci-dummy-token npm run test:unit` |
| Coverage | `TRELLO_KEY=ci-dummy-key TRELLO_TOKEN=ci-dummy-token npm run test:coverage` |
| Integration suite | `npm run test:ci` |
| Sharded run | `npx vitest run --shard=1/2` / `--shard=2/2` |
| Fail fast | `npm run test:failfast` |
| Disable fail fast | `npm run test:no-failfast` |

## Parallel execution

The framework is parallel-safe because each test owns its own temporary board. To run two shards
locally:

```bash
CT_SHARD_INDEX=0 npx vitest run --shard=1/2 &
CT_SHARD_INDEX=1 npx vitest run --shard=2/2 &
wait
npm run merge:results
```

## Fail fast

| Variable | Effect |
|---|---|
| `FAIL_FAST=1` | Vitest `bail: 1`; the run stops at the first failure. |
| `FAIL_FAST=0` | Vitest `bail: 0`; every test runs and the report is complete. |

`npm run demo:failfast` runs a controlled demonstration of both modes.

## Artifacts

| Artifact | Contents |
|---|---|
| `coverage/` | HTML, `cobertura` and `json-summary` coverage reports. |
| `reports/` | JUnit XML, JSON results and the custom HTML report. |
| `logs/` | Structured JSON Lines execution log. |
| `allure-results/` | Raw Allure results (integration workflow). |

## Troubleshooting

- **`TRELLO_KEY`/`TRELLO_TOKEN` missing** — add the repository secrets or export them locally.
- **HTTP 429** — the client retries with backoff; reduce shards or wait for the Trello rate window.
- **Tests collide** — ensure every test uses `useTempBoard` and does not assert on global counts.
- **Allure page is blank over `file://`** — serve the report over HTTP (`npm run allure:open`).
