# First npm release · 0.1.0

**Published on npm.** The registry returned 0.1.0 for Core, Data and React. All three SHA-512 integrity values matched the approved inventory. A clean registry consumer resolved a single Core 0.1.0 for React and passed `parseDocument`, React SSR and Data export checks. The [Context7 index](https://context7.com/hbx12/markflow) returned streaming examples for `/hbx12/markflow`. The initial release predates Trusted Publishing. Do not republish these versions.

## Manifest review

At bootstrap each library manifest had version `0.1.0`, omitted `private` and set `"publishConfig": { "access": "public" }`. Verify ESM, Apache-2.0, the public declarations, file lists and repository directory under `git+https://github.com/hbx12/Markflow.git`.

| Manifest | Published archive | Runtime contract |
| --- | --- | --- |
| [@markflowjs/core](../packages/core/package.json) | `markflowjs-core-0.1.0.tgz` | Keep `@types/mdast` 4.0.4, `mdast-util-from-markdown` 2.1.0, `mdast-util-gfm` 3.1.0 and `micromark-extension-gfm` 3.0.0. No peers. |
| [@markflowjs/data](../packages/data/package.json) | `markflowjs-data-0.1.0.tgz` | No runtime dependencies or peers. |
| [@markflowjs/react](../packages/react/package.json) | `markflowjs-react-0.1.0.tgz` | Require peers `@markflowjs/core` **exactly 0.1.0** and `react` ^19.0.0. Keep `shiki` ^4.8.2 optional via `peerDependenciesMeta`. |

## Reviewed artifacts

Use Node 24 and npm 11. The release was packed with Node 24.22.3 and npm 11.19.1. Reproduce from the reviewed source commit `258ffb52ff00888e18ca084c504cf46b9cf010d5` with an empty sibling directory. Keep the archives and inventory outside Git.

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

## Verify the public registry

```sh
npm view @markflowjs/core@0.1.0 dist.integrity
npm view @markflowjs/data@0.1.0 dist.integrity
npm view @markflowjs/react@0.1.0 dist.integrity
```

Compare each result with the corresponding archive's SHA-512 integrity. For an application check follow the [React starter](../reference/start.md) and run `npm ls @markflowjs/core --all`.

## Later trusted publishing

The [release workflow](../.github/workflows/publish.yml) excludes bootstrap `v0.1.0`. It cannot be dispatched manually. A push, tag creation alone, PR or existing release does not start publication. Configuration below is a separate owner action.

### One-time setup after bootstrap

1. Create the [GitHub environment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) `npm-release` first. Restrict deployments to tags matching `v*` only, require reviewer `hbx12` and disallow bypass. Allow self-review for the sole owner to approve their own release. Protect release tags and review changes to workflows and scripts before tagging. Keep automation disabled if protection is unavailable.
2. In npm package settings, add a [Trusted Publisher](https://docs.npmjs.com/trusted-publishers/) for **each** of `@markflowjs/core`, `@markflowjs/data` and `@markflowjs/react`. Select GitHub Actions, owner **hbx12**, repository **Markflow**, workflow filename **publish.yml** (filename only), environment **npm-release**, publish and stage publish permissions without dist-tag management. Verify each saved binding. Verify validation after the first successful OIDC publish. Do not store an npm token.
3. Only after review, set the GitHub **environment variable** `NPM_RELEASE_ENABLED` to `true` exclusively in that protected environment. Remove it to stop future runs. An unconfigured environment alone cannot enable publication. Use GitHub-hosted runners with Node 24.22.3 and npm 11.19.1 (OIDC minimum Node 22.14.0 and npm 11.5.1).

### Rehearse and approve

Update all three versions, exact React Core peer, locks, archive filenames, version assertions in `scripts/check.py` and `site/check_tutorial.py`, guides and generated reference together. From a clean checkout with the [test tools](../CONTRIBUTING.md#test-your-change), rehearse against the current version, replacing the example tag for later candidates. Use a new output directory. Neither validation command publishes.

```sh
python scripts/test_release.py
python scripts/check.py --artifacts ../verified-archives
python scripts/release.py v0.2.0 ../verified-archives
```

For a later stable version, only the owner publishes a full [GitHub release](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release) with tag `vX.Y.Z` and exact title `Markflow vX.Y.Z` on the reviewed main tip. Hold main there until verification completes. The build job tests all three archives without OIDC. Review the SHA-512 values in the summary against the rehearsal before approving. The environment job alone receives OIDC and downloads that run's artifact by ID. It checks the combined digest and live release, then publishes those same files in Core → Data → React order with provenance and lifecycle scripts disabled.

### Interrupted release

Stop on any error. Check all three version histories, latest tags, SHA-512 integrity and provenance on npm against the approved run. Allow for registry processing. Never retry an uncertain write or move the tag. The workflow checks at most 16 times per package, ten seconds apart with a 160-second read budget per package, when a newly published version is absent. Missing package metadata, conflicting bytes, missing provenance, non-prefix releases or newer stable versions block continuation.

After manual verification, only the owner should **re-run failed jobs** on the same release within the five-day artifact window and approve again. An exact matching prefix can be skipped only on a rerun. All three matching means no writes. If the artifact expired or refs changed, stop for a separate recovery review. For a conflicting immutable version, prepare a new coordinated version instead of overwriting it. Verify provenance, integrity and a fresh install after completion.

## Download badges after launch

Only activate each line in the root README after its package page and monthly count resolve. Check the npm downloads endpoint for each name, for example `https://api.npmjs.org/downloads/point/last-month/@markflowjs%2Fcore`. Keep counts separate. One installation may fetch multiple packages, and downloads do not represent unique users.

```markdown
[![Core downloads per month](https://img.shields.io/npm/dm/@markflowjs/core?label=core%2Fmonth)](https://www.npmjs.com/package/@markflowjs/core)
[![Data downloads per month](https://img.shields.io/npm/dm/@markflowjs/data?label=data%2Fmonth)](https://www.npmjs.com/package/@markflowjs/data)
[![React downloads per month](https://img.shields.io/npm/dm/@markflowjs/react?label=react%2Fmonth)](https://www.npmjs.com/package/@markflowjs/react)
```
