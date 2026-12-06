# Security Policy

## Supported versions

| Version | Supported |
|---|---|
| `1.x` | ✅ |

## Reporting a vulnerability

Please do **not** open a public issue for security problems.
Report them privately through GitHub's *Security → Report a vulnerability* flow
or by contacting the maintainer [@xjapn03](https://github.com/xjapn03).

Include:

- a description of the issue,
- steps to reproduce,
- the potential impact,
- any suggested remediation.

You can expect an acknowledgement within 72 hours.

## Secrets

This repository never stores real credentials. `.env` is git-ignored and only
`.env.example` is versioned. If a credential is ever committed by mistake,
rotate it immediately and purge it from the history.
