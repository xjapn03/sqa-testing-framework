# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-06

### Added

- Feature-based end-to-end suites for **Cards**, **Checklists**, **Custom Fields**, **Lists** and **Members**.
- `RequestManager` singleton with retry and exponential backoff for HTTP `429`.
- Zod-based schema validation with **soft assertions** across all contract checks.
- `useTempBoard()` lifecycle hook for isolated, parallel-safe test data.
- Multi-format reporting: JUnit XML, JSON, custom HTML and Allure.
- V8 code coverage and API **operation coverage** tooling.
- Configurable **fail-fast** (`FAIL_FAST`) and deterministic 2-shard parallel execution.
- GitHub Actions CI (lint, unit tests, coverage), manual integration workflow and CodeQL analysis.
- Project documentation, contributing guidelines and MIT license.
