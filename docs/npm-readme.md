# Product Studio

Product Studio is a local workspace for projects, tasks, roadmaps, decisions, spending, and service health. Use Node.js 24 LTS.

```sh
npx product-studio-local
npx product-studio-local demo
```

Visit `http://127.0.0.1:3000` for your local workspace. The fictional demo runs at `http://127.0.0.1:3001` and resets when stopped. Use `--port` to choose another port.

Your workspace starts empty and saves to `.product-studio/data.json` in your user home directory. Stop the server before copying or restoring this file. Set `PRODUCT_STUDIO_DATA_DIR` to use a different directory. Use one server per data directory.

See the [Product Studio repository](https://github.com/noahcg/ProductStudio-Open) for source, optional integrations, and contribution guidelines.
