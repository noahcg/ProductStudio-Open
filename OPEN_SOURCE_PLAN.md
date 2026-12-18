# Product Studio open-source release plan

Product Studio brings projects, tasks, roadmaps, decisions, spending, and infrastructure signals into one workspace. The first open-source release is available for people to run for their own projects.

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
- [x] **Publish the source release.** The candidate passed [GitHub Actions](https://github.com/noahcg/ProductStudio-Open/actions/runs/50321455179). The public repository contains the reviewed history and CI logs, private vulnerability reporting is enabled, and an unauthenticated clone succeeded. [Product Studio v0.1.0](https://github.com/noahcg/ProductStudio-Open/releases/tag/v0.1.0) tags the tested commit.
- [x] **Publish to npm.** [product-studio-local 0.1.0](https://www.npmjs.com/package/product-studio-local) is publicly available. The registry download exactly matches the tested tarball, and a clean unauthenticated installation passed the CLI, restart persistence, and demo isolation checks. The same archive is available as a [GitHub release asset](https://github.com/noahcg/ProductStudio-Open/releases/tag/v0.1.0).
