# Optional integrations

Set only the credentials you use and restart Product Studio after changing them. In a source checkout, copy `.env.example` to `.env.local` and keep `DATA_SOURCE=local` for your own workspace. With the npm package, set the credentials as environment variables in the terminal or system that launches `product-studio-local`.

## GitHub

Set `GITHUB_TOKEN` and enter `owner/repo` or the repository URL in the project’s settings. Create a fine-grained personal access token limited to the repositories you monitor. Give it **Contents: Read** and **Pull requests: Read**. Product Studio checks recent commits and pull requests. To disable it, remove `GITHUB_TOKEN` or set `GITHUB_MODE=off`. [GitHub commits permissions](https://docs.github.com/en/rest/commits/commits#list-commits) · [GitHub pull request permissions](https://docs.github.com/en/rest/pulls/pulls#list-pull-requests)

## Vercel

Set `VERCEL_ACCESS_TOKEN` and add the Vercel project name under the product’s connected services. Use a token scoped to the account or team that can read that project's deployments. For a team, enter the team slug in product settings or set `VERCEL_TEAM_ID` in `.env.local`. Product Studio reads deployment status and metadata. To disable it, remove the token or set `VERCEL_MODE=off`. [Vercel API authentication](https://vercel.com/docs/rest-api) · [List deployments](https://vercel.com/docs/rest-api/deployments/list-deployments)

## Supabase monitoring

Set `SUPABASE_ACCESS_TOKEN` to a Supabase Management API personal access token and enter the Supabase project reference under the product’s connected services. Use `projects_read` on a fine-grained token scoped to the organization that owns the monitored project. Product Studio shows project status and includes usage figures when the API provides them. To disable monitoring, remove the token or set `SUPABASE_MONITOR_MODE=off`. [Supabase personal access tokens](https://supabase.com/docs/guides/platform/personal-access-tokens) · [List projects permissions](https://supabase.com/docs/reference/api/v1-list-all-projects)

## Cloudflare Registrar

Set `CLOUDFLARE_API_TOKEN` with **Registrar Domains Read** for the account that holds the domain. Set the account ID under the product’s connected services or use `CLOUDFLARE_ACCOUNT_ID` as a default. Add the hostname in project settings, then use **Check domain** in the project's services. The check reads registration information from Cloudflare and connects to the hostname over TLS to inspect its certificate. To disable checks, remove `CLOUDFLARE_API_TOKEN`. [Cloudflare registration permissions](https://developers.cloudflare.com/api/registrar/registrations/methods/get/)

## OpenAI meeting notes

Set `OPENAI_API_KEY` to a project key with permission to call Audio Transcriptions and Responses. A restricted key only needs write access to those endpoints. When you submit audio from **Meeting notes**, Product Studio sends the audio to OpenAI for transcription and sends the transcript and project name to OpenAI for summarization. To disable it, remove `OPENAI_API_KEY`. [OpenAI project key permissions](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform)
