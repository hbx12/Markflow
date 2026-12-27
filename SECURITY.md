# Security policy

## Scope

Markflow is in development at 0.0.0. There is no published release or maintained release branch. Include the exact commit you tested. Reports about the current packages, examples, documentation tooling and site are welcome.

## Report privately

1. Open this repository's **Security** tab. If GitHub offers **Report a vulnerability**, use that private form. Availability depends on repository settings.
2. If the form is missing, use an established private channel to a maintainer if you already have one. Otherwise ask a maintainer for a private reporting channel without describing the issue. Wait for a verified destination before sending details.
3. Keep vulnerability details out of ordinary issues, pull requests, public forks, discussions and shared recordings. Restrict the report to people who need it.

Include the affected entry point and version, runtime, operating system, prerequisites, expected behavior, observed impact and a minimal synthetic reproduction. Redact identifiers, secrets and real conversations. Report exposed credentials to the responsible owner for revocation. Never paste them into a report.

## Safe investigation and coordination

Use only local fixtures and systems you are authorized to test. Avoid accessing others' data, disrupting services or contacting third-party endpoints. Share a suggested mitigation or regression test if available. Coordinate disclosure timing with maintainers before publishing details.

Maintainers should reproduce the issue in isolation, assess affected consumers and work on a fix privately. Verify the fix and agree on a safe advisory and upgrade path. No response deadline or private reporting feature is guaranteed.

See [rendering boundaries](reference/safety.md) and [host authorization](reference/actions.md) for integration guidance.
