# Product Studio

Product Studio is a local workspace for tracking your products and projects. Plan work, record decisions, follow spending, and check the services your products depend on. The core app runs on your machine without an account or API keys.

[Run Product Studio](#run-product-studio) · [Try the demo](#try-the-demo) · [Development](#development)

![Product Studio showing the fictional Field Notes Demo, with its project sidebar, task list, and project brief.](docs/product-studio-demo.jpg)

## Run Product Studio

Install [Node.js 24 LTS](https://nodejs.org/en/download). Run the production package from the [v0.1.0 release](https://github.com/noahcg/ProductStudio-Open/releases/tag/v0.1.0):

```sh
npm exec --yes --package=https://github.com/noahcg/ProductStudio-Open/releases/download/v0.1.0/product-studio-local-0.1.0.tgz -- product-studio-local
```

The npm registry is processing the package publication. Once it is available there, the shorter launch command will be:

```sh
npx product-studio-local
```

Open [Product Studio](http://127.0.0.1:3000) and go to **Products**. Create a product, add a project inside it, and create your first task. Use `--port` to choose another port, and stop the server with `Ctrl+C`.

To test the packaged app from a checkout, run `npm ci` and `npm run pack:npm`, then:

```sh
npm exec --package=./build/npm/product-studio-local-0.1.0.tgz -- product-studio-local
```

## Try the demo

```sh
npm exec --yes --package=https://github.com/noahcg/ProductStudio-Open/releases/download/v0.1.0/product-studio-local-0.1.0.tgz -- product-studio-local demo
```

The demo is available at [localhost:3001](http://127.0.0.1:3001) with fictional projects and tasks. Demo changes live in memory and reset when the server stops. Once the registry package is available, use `npx product-studio-local demo`. When developing from source, run `DATA_SOURCE=mock npm run dev` in a POSIX shell or set `DATA_SOURCE=mock` in `.env.local` before starting the app.

## Where your data lives

| How you run it | Default workspace file |
| --- | --- |
| npm package | `.product-studio/data.json` in your user home directory |
| Source checkout | `.product-studio/data.json` in the checkout |

The file is created on your first change. For a backup, stop Product Studio and copy the file. To restore it, stop the app and replace the file. Set `PRODUCT_STUDIO_DATA_DIR` to use a different location. If you switch from a checkout to the npm package, point it at your checkout’s data directory or copy the saved file while both servers are stopped.

Product Studio binds to loopback for single-user use. Run one server per data directory. The studio background follows local time when you open the app. Use **Settings → Background Atmosphere** to turn it off.

## Optional integrations

GitHub, Vercel, Supabase monitoring, Cloudflare Registrar, and OpenAI meeting notes are optional. See the [integration guide](docs/integrations.md) for setup, minimum permissions, what each service receives, and how to turn it off.

## Development

Clone the repository and start the app with Node.js 24 LTS:

```sh
git clone https://github.com/noahcg/ProductStudio-Open.git
cd ProductStudio-Open
npm ci
npm run dev
```

For a production build, run `npm run build` followed by `npm start`. If you used `.env.local` to enable the demo, set `DATA_SOURCE=local` to return to your workspace. You can also set `PRODUCT_STUDIO_OWNER_NAME` to personalize the dashboard greeting.

## Checks

Run the unit tests, lint, production build, and first-run browser check before submitting changes.

```sh
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
npm run pack:npm
npm run test:npm
```

CI runs the first-run browser check against both the production build and the installed npm tarball. It exercises an empty workspace, record creation, restart persistence, and demo isolation with temporary data. The package check also starts from different working directories and verifies that the same home-based workspace is available.

See [Contributing](CONTRIBUTING.md) for changes and bug reports, the [security policy](SECURITY.md) for private reporting, and the [changelog](CHANGELOG.md) for release notes.

## License

Product Studio is available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for dependency and icon attribution.
