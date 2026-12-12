# Contributing to Product Studio

The first release supports a single user running Product Studio on localhost. See the [release plan](OPEN_SOURCE_PLAN.md) for scope.

- Follow the [quickstart](README.md#run-locally) to install and run the app.
- For a regular bug report, open a GitHub issue with the steps, expected and actual behavior, and your Node.js version and operating system. Use fictional or redacted workspace data. Follow the [security policy](SECURITY.md) for vulnerabilities.
- For a code change, open a pull request that describes what changed and how you verified it. Run the [local checks](README.md#checks). Changes to the first-run flow should pass the production browser check with a temporary workspace and no integration credentials.
