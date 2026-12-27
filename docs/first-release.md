# First release candidate · 0.1.0

**Unpublished on npm.** These are final-version candidate archives, not a SemVer prerelease. Public access in a manifest does not publish a package. The site remains private in npm. See the [maintainer checklist](maintainers.md#package-release) for ownership and recovery.

## Manifest review

Each library manifest has version `0.1.0`, omits `private` and sets `"publishConfig": { "access": "public" }`. Verify ESM, Apache-2.0, the public declarations, file lists and repository directory under `git+https://github.com/hbx12/Markflow.git`.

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

## Reviewed artifacts

Use Node 24 and npm 11. The candidate was packed with Node 24.22.3 and npm 11.19.1. Reproduce from the reviewed checkout with an empty sibling directory. Keep the archives and inventory outside Git.

```sh
mkdir ../markflowjs-0.1.0
npm pack ./packages/core ./packages/data ./packages/react --ignore-scripts --json --pack-destination ../markflowjs-0.1.0 > ../markflowjs-0.1.0/inventory.json
cd ../markflowjs-0.1.0
sha256sum *.tgz
```

Compare all three SHA-256 values with the reviewed list below. On macOS use `shasum -a 256 *.tgz`. Stop on any mismatch. Revalidate the source and replacement archives before proceeding.

```text
f7e33132d6bd590efc12dd6a2b29ce7bc87f3185fd5d3dd2429aeb282e240180  markflowjs-core-0.1.0.tgz
fc8466489c26967dc398eaadb05faf47f7dc0cfb8acd7008caab18287ffeb3d9  markflowjs-data-0.1.0.tgz
8222dffb4012458abecd872ad662240b9dddd77ed2e24cc77758b3836cc66178  markflowjs-react-0.1.0.tgz
```

## Manual bootstrap after approval and 2FA

These commands write to the public registry. Run them **one at a time** only after verifying the owner, organization access, authentication, 2FA and release authorization. Use a trusted interactive terminal in the verified archive directory. Complete npm's prompts privately. Never put credentials or one-time codes on a command line. A registry version cannot be overwritten.

Publish Core first. Check that the registry integrity matches the corresponding `integrity` in the reviewed inventory and that the package installs in a fresh consumer. Stop on any failure or unexpected version.

```sh
npm publish ./markflowjs-core-0.1.0.tgz --access public --tag latest --ignore-scripts --registry=https://registry.npmjs.org/
npm view @markflowjs/core@0.1.0 dist.integrity --registry=https://registry.npmjs.org/
```

Data is independent. Apply the same checks.

```sh
npm publish ./markflowjs-data-0.1.0.tgz --access public --tag latest --ignore-scripts --registry=https://registry.npmjs.org/
npm view @markflowjs/data@0.1.0 dist.integrity --registry=https://registry.npmjs.org/
```

Publish React only after verifying Core. Recheck peer resolution from the registry and rerun the starter before changing the unpublished status.

```sh
npm publish ./markflowjs-react-0.1.0.tgz --access public --tag latest --ignore-scripts --registry=https://registry.npmjs.org/
npm view @markflowjs/react@0.1.0 dist.integrity --registry=https://registry.npmjs.org/
```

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
