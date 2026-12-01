# SQA Testing Framework

API testing framework built with **Vitest** for a quality-assurance (SQA) capstone project at Jala University.

## Features
- Tagged suites: `smoke`, `regression`, `functional`, `negative`, `acceptance`.
- Custom reporters: JUnit XML, JSON and HTML.
- Shared structure: clients, fixtures, reporters and helpers.
- CI/CT pipeline ready (GitLab CI include `ci.yml` + `ct.yml`).

## Commands
```bash
cd "src/Team 3"
npm ci
npm run test
npm run test:smoke
npm run test:regression
npm run test:coverage
npm run test:ci
```

## Stack
Node.js 24, Vitest, Zod, ky, ESLint.

## Contributors
See [CONTRIBUTORS.md](./CONTRIBUTORS.md).

## License
MIT — see [LICENSE](./LICENSE).
