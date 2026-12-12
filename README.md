# Product Studio

Product Studio is a local workspace for tracking projects, tasks, roadmaps, decisions, spending, and infrastructure signals.

See the [release plan](OPEN_SOURCE_PLAN.md) for the scope of the first open-source release.

## Run locally

Install [Node.js 24 LTS](https://nodejs.org/en/download), the version used in CI. Clone the repository and start the app:

```sh
git clone https://github.com/noahcg/ProductStudio-Open.git
cd ProductStudio-Open
npm ci
npm run dev
```

Open [Product Studio](http://127.0.0.1:3000), go to **Products**, and create a product. Create a project inside it, then add your first task. The local workspace runs without an account or API keys. For a production build, run `npm run build` followed by `npm start`.

The server binds to loopback for single-user local use. Keep it off public networks. Run one server against each data directory.

The studio background follows your local time when you open the app. To turn it off, open **Settings → Background Atmosphere**.

## Workspace data and demo

The local workspace starts empty. Your first change creates `.product-studio/data.json` in the checkout. To back it up, stop the app and copy that file to a safe location. To restore it, replace the file while the app is stopped. Set `PRODUCT_STUDIO_DATA_DIR` to use a different directory.

To try the fictional demo, copy `.env.example` to `.env.local`, set `DATA_SOURCE=mock`, and restart the server. The demo keeps changes in memory and resets on restart. Set `DATA_SOURCE=local` to return to your saved workspace. You can also set `PRODUCT_STUDIO_OWNER_NAME` to personalize the dashboard greeting.

## Optional integrations

The core workspace runs without credentials. See the [integration guide](docs/integrations.md) for setup, minimum permissions, what each service receives, and how to turn it off.

## Checks

Run the unit tests, lint, production build, and first-run browser check before submitting changes.

```sh
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

CI installs Chromium and its system dependencies with `npx playwright install --with-deps chromium`. The browser check starts the production build on loopback with integration credentials cleared and a temporary data directory. It verifies that the workspace starts empty, you can create a product, project, and task, and all three are available after restarting the server. It also edits the fictional demo and verifies that the saved workspace is unchanged when you switch back to local mode. The check manages its own server and removes its temporary data when it finishes.

See [Contributing](CONTRIBUTING.md) for changes and bug reports and the [security policy](SECURITY.md) for private reporting.

## License

Product Studio is available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for dependency and icon attribution.
