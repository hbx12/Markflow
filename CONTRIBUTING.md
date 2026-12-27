# Contributing to Markflow

Pull requests are welcome. Start from the current main branch, keep the change focused and use the public package entries in examples. Include reproduction steps, relevant tests, and any limitations. For rendering changes, check mixed-language content, keyboard use and safe text fallback. Do not include credentials or private conversation data.

## Choose the right channel

- Search [existing issues](https://github.com/hbx12/Markflow/issues) and the [developer reference](reference/index.md). If the problem is new, [report a bug](https://github.com/hbx12/Markflow/issues/new?template=bug.yml), [suggest a feature](https://github.com/hbx12/Markflow/issues/new?template=feature.yml) or [flag a documentation gap](https://github.com/hbx12/Markflow/issues/new?template=docs.yml).
- For suspected vulnerabilities, follow [Security](SECURITY.md) before sharing details. For conduct concerns, see the [Code of Conduct](CODE_OF_CONDUCT.md).
- Keep examples synthetic. Remove identifying details from logs, URLs, clipboard contents and screenshots.

## Who accepts changes

Only the repository owner, @hbx12, authorizes acceptance and merges external contributions. Other reviews are welcome. Neither a third-party approval nor passing CI substitutes for the owner’s decision. Keep auto-merge off. [CODEOWNERS](.github/CODEOWNERS) routes review requests for every path, including itself. Enforcement depends on a separate [branch protection rule](docs/maintainers.md#owner-review-on-main).

The owner can push their own tested changes directly to `main`. GitHub prevents authors from approving their own pull requests, so a self-authored PR cannot supply the owner review.

## Work on a branch

For a first contribution, try a small documentation fix or a failing example you can reproduce. Check the [roadmap](ROADMAP.md) and existing issues before starting a large change. If you find a problem with a translated example, identify the guide, language and specific snippet.

External contributors should use **Fork** on GitHub when available. If forking is unavailable, wait for access. Clone your fork rather than pushing to the upstream repository. Replace `YOUR-LOGIN` with your GitHub username.

```sh
git clone https://github.com/YOUR-LOGIN/Markflow.git
cd Markflow
git remote add upstream https://github.com/hbx12/Markflow.git
git remote -v
git fetch upstream
git switch -c fix/stream-selection upstream/main
```

For a later contribution, start with a clean tree, fetch upstream again and choose a fresh branch name. Use your own descriptive branch name. Include a small regression test for a bug. For an API change, describe compatibility, fallback and migration, then update the declarations and examples.

## Test your change

Use a trusted checkout on Linux with a POSIX shell. CI targets Ubuntu 24.04, Node.js 24.22.3, npm 11.19.1 and Python 3.12.14. Use WSL with Linux tools on Windows. Run from the root. The fast path only needs Node, npm and Python.

```sh
python3 scripts/check.py --packages
```

For the complete run, set up a virtual environment outside the checkout. Playwright selects its matching Chromium headless shell. On a minimal Ubuntu machine, add `--with-deps` to the browser install if you approve system package installation.

```sh
python3 -m venv ../markflow-checks
. ../markflow-checks/bin/activate
python -m pip install -r scripts/requirements.txt
python -m playwright install --only-shell chromium
python scripts/check.py
```

The full run includes the fast path. It stops at the first failure. It refreshes local dependencies via `npm ci`, checks dry runs and real tarballs against source files and notices, verifies the generated reference and builds the site. Chromium tests both renderers, the playground, experiments, guide copy and CRLF input. Temporary apps verify matching archives, Core peer resolution, strict TypeScript, React and the Vanilla, Vue and Svelte samples. To debug with a system browser set `MARKFLOW_CHROMIUM` to its absolute executable path and report the version.

Allow downloads from npm, PyPI and Playwright. Temporary consumer installs resolve transitive dependencies at run time. The browser checks overwrite clipboard contents. Install lifecycle scripts are disabled by the runner, but tests, examples and build tools execute checkout code. Review changes first and use an isolated environment without secrets. No provider credentials are needed.

The [workflow](.github/workflows/checks.yml) uses read-only repository contents and skips jobs on private repositories. Run checks locally while private. Include the command and results in the PR and sign off your commits below.

| Change | Evidence to include |
| --- | --- |
| Stream or parser | Minimal input, event order, finish or cancel, late events and expected source. |
| UI or styling | Browser and viewport, keyboard focus, both directions, light and dark, reduced motion and before/after images where useful. |
| Site or guides | Run the site build and applicable [browser checks](README.md#verify-the-archives-and-tutorial). Test the copied sample in a fresh app. |
| Packaging | Check `npm pack --dry-run` in the package and install the actual archive in a temporary app. Confirm public imports, peers, LICENSE and NOTICE. |

For documentation changes edit matching pages under `site/docs/en` and `site/docs/ar`. Put shared runnable examples in `site/docs/samples`. Reinstall the site after package changes, then run these from the root.

```sh
node site/docs/reference.mjs
node site/docs/reference.mjs --check
git diff --check
git status --short
```

Review the generated reference alongside the source. Include new files deliberately. Keep dependency changes and their lockfiles together. Exclude local configuration, build output and package archives.

## Developer Certificate of Origin

Read the [Developer Certificate of Origin 1.1](https://developercertificate.org/). By signing off each commit you certify that you have the right to submit the contribution under the applicable license and accept the DCO terms, including the public record of your contribution. Use your own name and email. Review your Git identity first.

```sh
git config user.name
git config user.email
git commit -s -m "Describe the change"
```

Check the resulting `Signed-off-by: Your Name <you@example.org>` trailer with `git log -1 --format=%B`. Sign off only when you can make the certification. Never sign for another person.

Submit library contributions under [Apache-2.0](LICENSE). Identify any third-party material in your pull request, including its origin, license, changes and required notices. Preserve existing attribution. Explain which checks you ran and which remain pending. For package changes, use the [archive checks](README.md#verify-the-archives-and-tutorial) and verify the license and notice files.

## Open a pull request

Stage only the intended paths and inspect `git diff --cached` before committing. Check that `origin` is your fork. Push only the topic branch.

```sh
git status --short
git log --oneline upstream/main..HEAD
git push -u origin HEAD
```

On GitHub choose **Compare & pull request**. Set the base to `hbx12/Markflow` on `main` and compare your fork’s topic branch. Fill out the pull request template with the problem, an example, checks and their results. Mark any untested environments explicitly. Link related issues where available. Respond to review with focused updates and repeat affected checks.

Use the same branch for review fixes. Sign off each follow-up commit, rerun the affected checks and push normally. Once accepted, see [how to request contributor credit](CONTRIBUTORS.md#request-credit-or-a-correction).

## Optional support

Commercial use of the library is free under Apache-2.0. Financial support is voluntary. No payment, donation or sponsorship is required to use the library or submit a pull request.
