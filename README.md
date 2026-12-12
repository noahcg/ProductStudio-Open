# Product Studio

Product Studio is a local workspace for tracking projects, tasks, roadmaps, decisions, spending, and infrastructure signals.

This private repository is preparing the first open-source release. See the [release plan](OPEN_SOURCE_PLAN.md) for the remaining work.

## Run locally

Install Node.js 20.9 or later. From the checkout, run:

```sh
npm ci
npm run dev
```

Open [Product Studio](http://127.0.0.1:3000), go to **Products**, and create a product. Create a project inside it, then add your first task. For a production build, run `npm run build` followed by `npm start`.

The server binds to loopback for single-user local use. Keep it off public networks. Run one server against each data directory.

## Workspace data and demo

The local workspace starts empty. Your first change creates `.product-studio/data.json` in the checkout. To back it up, stop the app and copy that file to a safe location. To restore it, replace the file while the app is stopped. Set `PRODUCT_STUDIO_DATA_DIR` to use a different directory.

To try the fictional demo, copy `.env.example` to `.env.local`, set `DATA_SOURCE=mock`, and restart the server. The demo keeps changes in memory and resets on restart. Set `DATA_SOURCE=local` to return to your saved workspace. You can also set `PRODUCT_STUDIO_OWNER_NAME` to personalize the dashboard greeting.

## Optional integrations

The core workspace runs without credentials. Set integration tokens in `.env.local` and restart the server to enable monitoring. In an existing project’s settings, enter its GitHub `owner/repo` or repository URL. Vercel and Supabase monitoring are configured in product settings. When OpenAI meeting notes are enabled, submitted audio goes to OpenAI for transcription. The transcript and project name go to OpenAI for summarization.

## Checks

Run `npm test`, `npm run lint`, and `npm run build` before submitting changes.
