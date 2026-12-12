# Product Studio open-source release plan

Product Studio brings projects, tasks, roadmaps, decisions, spending, and infrastructure signals into one workspace. This repository is the private staging area for a first release people can run for their own projects.

## First release

Ship a single-user web app that runs on localhost, starts with an empty workspace, and saves data locally. Offer a separate demo with fully fictional data. Keep GitHub, Vercel, Supabase monitoring, Cloudflare, and OpenAI meeting notes optional. Treat the macOS desktop package and hosted or shared deployment as follow-up work.

## Staged so far

The web snapshot starts from original commit `87bb68a`. It has a blank local workspace, a separate fictional demo, per-project GitHub configuration, loopback defaults, a quickstart, and a CI workflow. Desktop packaging, founder artwork, and the Supabase deployment files are deferred.

## Remaining release work

- [ ] **Review the release contents.** Check attribution for the staged source and icon, and review any additional branding or screenshots proposed for release.
- [ ] **Document each optional integration.** Include minimum credential permissions and how to disable each service. For a later hosted or shared release, add authentication and workspace authorization, review Supabase migrations and persistent storage, and protect integration-backed actions.
- [ ] **Choose an open-source license.** MIT is a candidate for permissive reuse. Confirm rights to distribute the code and bundled assets, review dependencies and required notices, and add the approved license and attribution. [GitHub’s licensing guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
- [ ] **Finish release documentation.** Add contribution and security reporting instructions.
