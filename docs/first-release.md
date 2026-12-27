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

The [release workflow](../.github/workflows/publish.yml) excludes bootstrap `v0.1.0`. It cannot be dispatched manually. A push, tag creation alone, PR or existing release does not start publication. Configuration below is a separate owner action.

### One-time setup after bootstrap

1. Create the [GitHub environment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) `npm-release` first. Restrict deployments to tags matching `v*` only, require reviewer `hbx12` and disallow bypass. Allow self-review for the sole owner to approve their own release. Protect release tags and review changes to workflows and scripts before tagging. Keep automation disabled if protection is unavailable.
2. In npm package settings, add a [Trusted Publisher](https://docs.npmjs.com/trusted-publishers/) for **each** of `@markflowjs/core`, `@markflowjs/data` and `@markflowjs/react`. Select GitHub Actions, owner **hbx12**, repository **Markflow**, workflow filename **publish.yml** (filename only), environment **npm-release**, publish permission only. Verify each binding is active. Do not store an npm token.
3. Only after review, set the GitHub **environment variable** `NPM_RELEASE_ENABLED` to `true` exclusively in that protected environment. Remove it to stop future runs. An unconfigured environment alone cannot enable publication. Use GitHub-hosted runners with Node 24.22.3 and npm 11.19.1 (OIDC minimum Node 22.14.0 and npm 11.5.1).

### Rehearse and approve

Update all three versions, exact React Core peer, locks, archive filenames, version assertions in `scripts/check.py` and `site/check_tutorial.py`, guides and generated reference together. From a clean checkout with the [test tools](../CONTRIBUTING.md#test-your-change), rehearse against the current version, replacing the example tag for later candidates. Use a new output directory. Neither validation command publishes.

```sh
python scripts/test_release.py
python scripts/check.py --artifacts ../verified-archives
python scripts/release.py v0.1.0 ../verified-archives
```

For a later stable version, only the owner publishes a full [GitHub release](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release) with tag `vX.Y.Z` and exact title `Markflow vX.Y.Z` on the reviewed main tip. Hold main there until verification completes. The build job tests all three archives without OIDC. Review the SHA-512 values in the summary against the rehearsal before approving. The environment job alone receives OIDC and downloads that run's artifact by ID. It checks the combined digest and live release, then publishes those same files in Core → Data → React order with provenance and lifecycle scripts disabled.

### Interrupted release

Stop on any error. Check all three version histories, latest tags, SHA-512 integrity and provenance on npm against the approved run. Allow for registry processing. Never retry an uncertain write or move the tag. The workflow polls reads for up to a minute when a newly published version is absent. Missing package metadata, conflicting bytes, missing provenance, non-prefix releases or newer stable versions block continuation.

After manual verification, only the owner should **re-run failed jobs** on the same release within the five-day artifact window and approve again. An exact matching prefix can be skipped only on a rerun. All three matching means no writes. If the artifact expired or refs changed, stop for a separate recovery review. For a conflicting immutable version, prepare a new coordinated version instead of overwriting it. Verify provenance, integrity and a fresh install after completion.

## Download badges after launch

Only activate each line in the root README after its package page and monthly count resolve. Check the npm downloads endpoint for each name, for example `https://api.npmjs.org/downloads/point/last-month/@markflowjs%2Fcore`. Keep counts separate. One installation may fetch multiple packages, and downloads do not represent unique users.

```markdown
[![Core downloads per month](https://img.shields.io/npm/dm/@markflowjs/core?label=core%2Fmonth)](https://www.npmjs.com/package/@markflowjs/core)
[![Data downloads per month](https://img.shields.io/npm/dm/@markflowjs/data?label=data%2Fmonth)](https://www.npmjs.com/package/@markflowjs/data)
[![React downloads per month](https://img.shields.io/npm/dm/@markflowjs/react?label=react%2Fmonth)](https://www.npmjs.com/package/@markflowjs/react)
```
