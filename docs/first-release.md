# First release proposal · 0.1.0

Review only. The tracked packages remain private at 0.0.0. This plan grants no registry access or release approval. Follow the [maintainer checklist](maintainers.md#package-release) for ownership, 2FA and recovery.

## Manifest changes for owner review

Apply these changes together only after approval. For each package set `version` to `0.1.0`, omit `private` and set `"publishConfig": { "access": "public" }`. Keep ESM, Apache-2.0, the existing exports, file lists, development dependencies and `git+https://github.com/hbx12/Markflow.git` with each package's current directory.

| Manifest | Candidate archive | Runtime contract |
| --- | --- | --- |
| [@markflowjs/core](../packages/core/package.json) | `markflowjs-core-0.1.0.tgz` | Keep `@types/mdast` 4.0.4, `mdast-util-from-markdown` 2.1.0, `mdast-util-gfm` 3.1.0 and `micromark-extension-gfm` 3.0.0. No peers. |
| [@markflowjs/data](../packages/data/package.json) | `markflowjs-data-0.1.0.tgz` | No runtime dependencies or peers. |
| [@markflowjs/react](../packages/react/package.json) | `markflowjs-react-0.1.0.tgz` | Require peers `@markflowjs/core` **exactly 0.1.0** and `react` ^19.0.0. Keep `shiki` ^4.8.2 optional via `peerDependenciesMeta`. |

## Candidate gates

- [ ] Confirm npm organization membership, publish rights for each name, public access and owner approval. A registry 404 does not reserve a name. Do not publish a test version or placeholder.
- [ ] Refresh the three package locks and site lock using the reviewed npm version. Keep the site private with its local package copies. Preserve the React lock's local Core resolution during bootstrap. Check each lock root against its manifest and every installed Markflow entry against 0.1.0. Reject unrelated dependency drift. Local file references may occur in development locks and site dependencies only.
- [ ] Update snapshot assertions in [the checker](../scripts/check.py), [tutorial verification](../site/check_tutorial.py), sample archive paths, bilingual guides, catalog, reference generator, Context7 config, site labels, security policy and README. Regenerate the reference and check for stale version claims. Keep unpublished wording until registry verification.
- [ ] Run the [full suite](../CONTRIBUTING.md#test-your-change) from a clean checkout using frozen locks. Compare dry-run and actual pack contents, including declarations, notices and license. Inspect the packed manifests for names, versions, public access and no local dependency paths. Confirm one shared Core with `npm ls @markflowjs/core --all` in the archive consumer. Test Core and Data independently without React.
- [ ] Retain the verified tarballs outside the checkout. Record the commit, approved tag `v0.1.0` and SHA-512 integrity for each archive. Recheck digests before any upload. Bootstrap only the approved real artifacts with interactive 2FA if required. Verify Core before React. Data can ship independently. Check registry integrity and clean installs before announcing availability.

## Later trusted publishing

After bootstrap, configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) separately for each existing package. Proposed matching settings are owner `hbx12`, repository `Markflow`, filename `release.yml` and environment `npm-release`. Reconfirm these values and npm requirements at activation. Publishing currently requires Node ≥22.14.0 and npm ≥11.5.1. Grant publishing only.

- Trigger a future workflow only on a reviewed, published, non-prerelease GitHub release. Validate a stable SemVer tag, matching manifests and immutable commit on reviewed main. Reject moved tags, mismatched versions and unexpected existing versions. Never publish from PRs or ordinary pushes.
- Use GitHub-hosted runners and SHA-pinned actions. Build and test with read-only contents and no OIDC. Transfer only verified archives and bind their digests to that run and commit.
- Require owner approval through a protected environment. If unavailable, keep publication manual. Limit `id-token: write` to the publishing job with `contents: read`. Verify the artifact digests again and publish the exact tarballs without lifecycle scripts, rebuilding or long-lived tokens. Check provenance and integrity before proceeding to dependent packages.

## Download badges after launch

Only activate each line in the root README after its package page and monthly count resolve. Check the npm downloads endpoint for each name, for example `https://api.npmjs.org/downloads/point/last-month/@markflowjs%2Fcore`. Keep counts separate. One installation may fetch multiple packages, and downloads do not represent unique users.

```markdown
[![Core downloads per month](https://img.shields.io/npm/dm/@markflowjs/core?label=core%2Fmonth)](https://www.npmjs.com/package/@markflowjs/core)
[![Data downloads per month](https://img.shields.io/npm/dm/@markflowjs/data?label=data%2Fmonth)](https://www.npmjs.com/package/@markflowjs/data)
[![React downloads per month](https://img.shields.io/npm/dm/@markflowjs/react?label=react%2Fmonth)](https://www.npmjs.com/package/@markflowjs/react)
```
