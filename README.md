# Product Studio open-source release plan

Product Studio brings projects, tasks, roadmaps, decisions, spending, and infrastructure signals into one workspace. This repository is the private staging area for a first release people can run for their own projects.

## First release

Ship a single-user web app that runs on localhost, starts with an empty workspace, and saves data locally. Offer a separate demo with fully fictional data. Keep GitHub, Vercel, Supabase monitoring, Cloudflare, and OpenAI meeting notes optional. Treat the macOS desktop package and hosted or shared deployment as follow-up work.

## Work before release

- [ ] **Prepare the source.** Start from a reviewed snapshot of the original app. Preserve required attribution and review fixtures, screenshots, branding, service identifiers, and inherited environment settings. Leave local data, credentials, and build artifacts out of the release. If existing history will be carried over, audit it before import.
- [ ] **Make first launch usable.** Replace hardcoded owner and product defaults, separate blank and fictional demo data, and make it straightforward to create a first product, project, and task. Document where local data is saved and how to back it up.
- [ ] **Define supported deployment.** Bind the first release to loopback and document the single-user boundary. For hosted or shared access, add authentication and authorization for workspace data, review persistent storage and Supabase migrations, and protect integration-backed actions. Document what meeting transcription sends to OpenAI and the credentials each integration needs.
- [ ] **Choose an open-source license.** MIT is a candidate for permissive reuse. Confirm rights to distribute the code and bundled assets, review dependencies and required notices, and add the approved license and attribution. [GitHub’s licensing guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
- [ ] **Verify and document the release.** Add a clean-clone quickstart, run lint and a production build in CI, and smoke-test a credential-free start, first project and task creation, and persistence after restart. Add contribution and security reporting instructions before the repository goes public.
