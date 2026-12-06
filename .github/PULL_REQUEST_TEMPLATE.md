## What

<!-- Short description of the change. -->

## Why

<!-- Motivation, related issue or context. -->

## How to test

<!-- Exact commands or steps a reviewer should run. -->

```bash
npm run lint
npm run test:unit
# npm run test:<feature>
```

## Checklist

- [ ] Lint passes (`npm run lint -- --max-warnings=0`).
- [ ] Unit tests pass (`npm run test:unit`).
- [ ] The relevant feature suite passes.
- [ ] No `.env`, credentials, generated reports or `node_modules` are committed.
- [ ] Documentation was updated when behavior changed.
