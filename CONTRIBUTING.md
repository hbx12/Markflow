# Contributing to Markflow

Pull requests are welcome. Start from the current main branch, keep the change focused and use the public package entries in examples. Include reproduction steps, relevant tests, and any limitations. For rendering changes, check mixed-language content, keyboard use and safe text fallback. Do not include credentials or private conversation data.

## Choose the right channel

- Check existing issues and the [developer reference](reference/index.md). For ordinary bugs, feature requests or documentation corrections, choose the matching issue form if Issues is available.
- For suspected vulnerabilities, follow [Security](SECURITY.md) before sharing details. For conduct concerns, see the [Code of Conduct](CODE_OF_CONDUCT.md).
- Keep examples synthetic. Remove identifying details from logs, URLs, clipboard contents and screenshots.

## Work on a branch

Start with a current checkout and a clean working tree. Use a branch in a repository you can write to, or a fork when permitted. Keep one behavior change per pull request. Confirm which remote you are updating before pushing.

```sh
git status --short
git switch main
git pull --ff-only
git switch -c fix/stream-selection
```

For a fork, sync main with the upstream project first. Use your own descriptive branch name. Include a small regression test for a bug. For an API change, describe compatibility, fallback and migration, then update the declarations and examples.

## Test your change

Use Node.js 24 and npm 11. From the root in a POSIX shell, run the suite for each affected package. This loop runs all three.

```sh
for dir in packages/core packages/data packages/react; do
  (cd "$dir" && npm ci && npm test) || exit 1
done
```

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

Stage only the intended paths and inspect `git diff --cached` before committing. Push the topic branch to your writable remote and target main. Fill out the pull request template with the problem, an example, checks and their results. Mark any untested environments explicitly. Link related issues where available. Respond to review with focused updates and repeat affected checks.

## Optional support

Commercial use of the library is free under Apache-2.0. Financial support is voluntary. No payment, donation or sponsorship is required to use the library or submit a pull request.
