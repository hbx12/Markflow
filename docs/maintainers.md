# Maintainer checklist

The checkout is at unpublished 0.0.0. Each transition below needs an explicit owner decision. A passing check grants no publishing authority.

## Before opening the repository

- Review the entire reachable history, notices, dependencies, contact channels and example data for public access. Confirm the reporting route in [SECURITY.md](../SECURITY.md).
- Run the [full checks](../CONTRIBUTING.md#test-your-change) from a clean checkout. Verify the [workflow](../.github/workflows/checks.yml) pins against the upstream action tags. Review fork approvals, read-only permissions and runner budgets. After the visibility change, confirm Actions is enabled and dispatch the checks once on main. Check the job result before relying on it.

## Package release

1. Verify publishing rights in the approved `@markflowjs` npm organization, availability of each name, access, billing and maintainer 2FA. Review a coordinated SemVer version, compatibility notes, migration and rollback. Keep development packages private until a release change is approved.
2. In that change update versions, React's exact Core peer, local examples, locks, reference and snapshot assertions together. Remove the package privacy flags only for approved packages. Verify the repository URL and package directories, exports, types, optional peers, licenses and absence of local dependency paths in distribution metadata.
3. Run all checks on the reviewed commit. Retain the tested tarballs in a controlled release workspace before temporary cleanup. Compare integrity with the check output, inspect contents again and install those same files in a clean consumer. Approve a specific tag and artifact digests. Stop on any mismatch.
4. For a first release, review [npm's current instructions](https://docs.npmjs.com/trusted-publishers/) for new packages. If bootstrap is required, use a maintainer-authorized interactive release with 2FA and explicit public access for the real version. Never publish a placeholder. Verify Core before React. Data is independent. Check each registry digest and fresh install. If a release fails, pause dependent releases and guide users to the last working version.
5. For established packages configure Trusted Publishing separately per package. Match GitHub owner, repository, exact future workflow filename and protected environment. Use a supported Node and npm CLI on GitHub-hosted runners. Require a reviewed release or approved tag, environment approval and verified artifacts. Only the publishing job needs OIDC with `id-token: write` and `contents: read`. Verify provenance and avoid stored publishing tokens. Keep pushes to main and PR checks separate from publication.

## GitHub Pages

1. Keep Pages disabled until the owner approves public access and the site launch. Both jobs in [Publish documentation](../.github/workflows/pages.yml) require a public repository and the main branch.
2. Review the [site build](../site/README.md), dependencies and notices. Only `site/dist/` is uploaded. Once public, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Review deployment restrictions for the `github-pages` environment.
3. In **Actions → Publish documentation → Run workflow**, select `main`. Check the deployment URL and test `/Markflow/`, `#docs/start`, `#play`, `#compare`, the poster and video. Only then replace the pending address in the [README](../README.md) with verified links.
4. Subsequent pushes to main affecting the site, packages, reference, assets or Pages workflow trigger updates. Review these changes as deployment inputs. Manual runs can rebuild main without a new commit.

## Optional reference indexing

- **Context7** — Regenerate the [reference](../reference/index.md) and run the consistency check. Validate [context7.json](../context7.json) against its linked schema and inspect the root README too. Filters do not protect confidential files. After public access and indexing approval submit the exact public repository URL `https://github.com/hbx12/Markflow`. Verify the library ID against the owner and source. Query the intended version for Core streams, React peers and Data, then compare answers with the tested samples. Refresh after approved releases and check for stale installation advice.
