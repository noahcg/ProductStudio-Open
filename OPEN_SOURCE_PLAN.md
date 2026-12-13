# Product Studio open-source release plan

Product Studio brings projects, tasks, roadmaps, decisions, spending, and infrastructure signals into one workspace. This repository is the private staging area for a first release people can run for their own projects.

## First release

Ship a single-user web app that runs on localhost, starts with an empty workspace, and saves data locally. Offer a separate demo with fully fictional data. Keep GitHub, Vercel, Supabase monitoring, Cloudflare, and OpenAI meeting notes optional. Treat the macOS desktop package and hosted or shared deployment as follow-up work.

## Staged so far

The web snapshot starts from original commit `87bb68a`. It has the original stacked-card mark and favicon, a blank local workspace, a separate fictional demo, per-project GitHub configuration, loopback defaults, a quickstart, and a CI workflow. Desktop packaging and the Supabase deployment files are deferred.

The CI workflow runs a headless Chromium check after the production build. It exercises a fresh localhost workspace without integration credentials, verifies that a product, project, and task appear immediately after saving, restarts the server and opens the saved task, then verifies that edits in the fictional demo leave the saved workspace intact.

## Remaining release work

- [x] **Review the release contents.** Recorded the provenance of the source, header logo, favicon, and time-of-day studio backgrounds, along with dependency notices. [Third-party notices](THIRD_PARTY_NOTICES.md)
- [x] **Fix the Products page refresh after saves.** Products shows confirmed records while the route refreshes and releases save controls when the write completes. The production browser check verifies creation, edits, and deletions without a reload.
- [x] **Document optional integrations.** The guide covers credentials, minimum permissions, data sent, and how to disable each service. [Integration guide](docs/integrations.md)
- [x] **Select and add the MIT license.** [License](LICENSE)
- [x] **Document contributions and private security reporting.** [Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md)
- [x] **Update the dependency baseline.** Upgrade Next.js and its ESLint config to `16.5.1`, refresh affected transitive dependencies, and recommend Node.js 24 LTS in the quickstart. The updated lockfile passed `npm audit`.
- [x] **Verify the clean checkout.** On Node.js 24, `npm ci` and `npm run dev` started a blank workspace without credentials. The browser walkthrough verified creation, restart persistence, and demo isolation.
- [x] **Prepare npm distribution.** Build and test the `product-studio-local` tarball and document its launch commands, fictional demo, and home-based data directory.
- [ ] **Approve publication.** Confirm [GitHub Actions](https://github.com/noahcg/ProductStudio-Open/actions) passed on the candidate commit and review the history and Actions logs that would become public. After approval, make the repository public, enable [private vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository), verify a signed-out clone, and tag the tested commit `v0.1.0`.
- [ ] **Approve npm publication.** Verify ownership of `product-studio-local`, publish the tested tarball, and check the registry launch commands from a clean terminal.
