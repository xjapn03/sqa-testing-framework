# API operation coverage

Code coverage tells you how much of your *code* the tests execute. **Operation coverage** tells you
how much of the *documented API* the tests exercise. This repository implements the operation-coverage
metric described by Martín-López et al.:

> **Operation coverage** = executed operations / documented operations

An **operation** is a unique `HTTP method + path` pair (for example `GET /boards/{id}/lists`).

## Inventory

[`operations.json`](operations.json) is the operation inventory for the resources supported by the
framework:

| Resource | Description |
|---|---|
| `boards` | Boards and board sub-resources in scope. |
| `lists` | Lists. |
| `cards` | Cards and card sub-resources. |
| `checklists` | Checklists and check items. |
| `customFields` | Custom fields and options. |
| `members` | Members, stars and backgrounds. |
| `labels` | Labels. |

The inventory is derived from the official Trello REST API collection. Sub-resources outside the
scope of the framework (attachments, stickers, plugins, organizations, tokens, etc.) are excluded.

## Computing coverage

The calculation is deterministic: it reads the structured **JSON Lines** log produced by the
framework during a real integration run and matches each logged request against the inventory
templates (`{id}` is treated as a wildcard).

```bash
# 1. Run the integration suite to produce logs/test-run.log
npm run test:ci

# 2. Compute operation coverage
npm run coverage:api -- --log logs/test-run.log

# 3. Write the report to a file
npm run coverage:api -- --log logs/test-run.log --out docs/coverage/report.md

# 4. Regenerate the inventory from the official collection
node scripts/api-coverage.js \
  --collection path/to/trello-collection.json \
  --scope focused \
  --dump-inventory docs/coverage/operations.json
```

The report includes:

- operation coverage and path coverage percentages,
- the Test Coverage Level (TCL0 / TCL1 / TCL2),
- coverage per resource,
- executed, uncovered, unknown and ambiguous operations.

## Why it matters

A high code-coverage number can hide an untested API surface. Operation coverage complements code
coverage by measuring the **contract** the suite actually exercises, which is the relevant dimension
for an API testing framework.

## Limitations

- The inventory only covers the resources the framework supports.
- A request matched to a template proves the operation was called, not that every parameter or edge
  case was validated.
- The result depends on the run log: use a complete integration run, not a filtered subset.
