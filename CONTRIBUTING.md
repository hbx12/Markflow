# Contributing to Markflow

Pull requests are welcome. Start from the current main branch, keep the change focused and use the public package entries in examples. Include reproduction steps, relevant tests, and any limitations. For rendering changes, check mixed-language content, keyboard use and safe text fallback. Do not include credentials or private conversation data.

## Developer Certificate of Origin

Read the [Developer Certificate of Origin 1.1](https://developercertificate.org/). By signing off each commit you certify that you have the right to submit the contribution under the applicable license and accept the DCO terms, including the public record of your contribution. Use your own name and email. Review your Git identity first.

```sh
git config user.name
git config user.email
git commit -s -m "Describe the change"
```

Check the resulting `Signed-off-by: Your Name <you@example.org>` trailer with `git log -1 --format=%B`. Sign off only when you can make the certification. Never sign for another person.

Submit library contributions under [Apache-2.0](LICENSE). Identify any third-party material in your pull request, including its origin, license, changes and required notices. Preserve existing attribution. Explain which checks you ran and which remain pending. For package changes, use the [archive checks](README.md#verify-the-archives-and-tutorial) and verify the license and notice files.

## Optional support

Commercial use of the library is free under Apache-2.0. Financial support is voluntary. No payment, donation or sponsorship is required to use the library or submit a pull request.
