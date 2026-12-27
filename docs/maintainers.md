# Maintainer checklist

The checkout is at unpublished 0.1.0. Each transition below needs an explicit owner decision. A passing check grants no publishing authority.

## Before opening the repository

- Review the entire reachable history, notices, dependencies, contact channels and example data for public access. Confirm the reporting route in [SECURITY.md](../SECURITY.md).
- Run the [full checks](../CONTRIBUTING.md#test-your-change) from a clean checkout. Verify the [workflow](../.github/workflows/checks.yml) pins against the upstream action tags. Review fork approvals, read-only permissions and runner budgets. After the visibility change, confirm Actions is enabled and dispatch the checks once on main. Check the job result before relying on it.

## Owner review on main

Only @hbx12 accepts contributions. [CODEOWNERS](../.github/CODEOWNERS) requests that review for every path on the base branch, including changes to the ownership file. It grants no permissions and does not enforce approval by itself. External changes come through fork pull requests. Keep auto-merge off and leave the final merge to the owner.

After public launch, review [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). GitHub Free includes protection for public repositories. Do not assume private coverage or upgrade a plan for this checklist.

1. Audit collaborators, teams, deploy keys, installed apps and existing rulesets. Reserve write, merge, admin and bypass access for the owner. Remove conflicting access through an owner-approved change first. A required review alone cannot limit who presses Merge.
2. In **Settings → Branches → Add classic branch protection rule**, enter the exact branch pattern `main`. Enable **Require a pull request before merging**, **Require approvals** with **1** approval, and **Require review from Code Owners**. Optionally dismiss stale approvals on new commits. In either case review the final diff. Leave additional last-push approval off for a sole reviewer.
3. Leave **Do not allow bypassing the above settings** unchecked. Do not enforce the rule on administrators or require the owner to open a PR. Grant no additional bypass actors. Leave force pushes and deletions off. The owner may push tested changes directly and cannot approve their own PR.
4. Confirm the actual public PR job name and source app before requiring a status check. Expect `verify` from [Contributor checks](../.github/workflows/checks.yml) via GitHub Actions. Never require Pages jobs on a PR. Confirm on a non-owner PR that the owner is requested and a third-party review cannot unlock merging. Check overlapping rules if the owner loses direct push access.

## Package release

Review the [candidate 0.1.0 manifests and release gates](first-release.md) before changing any package. No release workflow is configured.

1. Verify publishing rights in the approved `@markflowjs` npm organization, availability of each name, access, billing and maintainer 2FA. Review a coordinated SemVer version, compatibility notes, migration and rollback. The three candidate packages are publishable. Keep the site private and never publish from the working directory.
2. Check versions, React's exact Core peer, local examples, locks, reference and snapshot assertions together. Check that only approved distribution packages target public access. Verify the repository URL and package directories, exports, types, optional peers, licenses and absence of local dependency paths in distribution metadata.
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

## Repository profile and discoverability

Apply the following only after owner approval. Review the public view signed out after launch.

**Suggested GitHub About**

> Streaming Markdown for AI chat in JavaScript and TypeScript. Framework-independent Core, optional React rendering, RTL support, syntax highlighting and interactive diagrams.

**Suggested topics**

`markdown` `streaming` `ai-chat` `llm` `javascript` `typescript` `react` `gfm` `rtl` `arabic` `syntax-highlighting` `developer-tools`

- [ ] Set the description and relevant topics. Leave Website empty until the [Pages checks](#github-pages) pass. Then use the verified HTTPS address, preserving the project path and trailing slash. Update both [English](../README.md) and [Arabic](../README.ar.md) launch notes.
- [ ] Review the [chat screenshot](../assets/markflow.webp) as a repository social preview. For the website, replace both relative image hints in [index.html](../site/index.html) with the verified absolute HTTPS poster URL. Add the canonical link and `og:url` for the verified root only. Fetch the built HTML and image without credentials and test actual unfurls. Relative previews can fail in crawlers. Hash routes share one HTML document. Do not advertise them as separately indexed pages or submit them as sitemap entries.
- [ ] Confirm issue forms and use existing labels. Choose `bug` for reproducible failures, `documentation` for guide corrections, `enhancement` for proposals, `accessibility` for access barriers and `question` for usage help. Reserve `good first issue` for scoped tasks with reproduction and acceptance steps. Mark actual open requests for collaboration with `help wanted`.
- [ ] Decide whether someone can moderate Discussions before enabling it. Keep support questions separate from private security reports. Review [credit requests](../CONTRIBUTORS.md) through pull requests with contributor consent. No bot or auto-commit is needed.
- [ ] Reconcile the [changelog](../CHANGELOG.md) and [roadmap](../ROADMAP.md) against verified results. After release, check each registry version and [download badge](first-release.md#download-badges-after-launch) independently. Confirm the public source and version before following the [Context7 checklist](#optional-reference-indexing).
