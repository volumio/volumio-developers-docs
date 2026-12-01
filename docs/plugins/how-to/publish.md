---
title: Publish your plugin
description: Put your Volumio plugin in the plugin store by opening a pull request to the sources repository. Volumio's CI builds and checks it, and Volumio publishes it.
---

Put your plugin in the plugin store with a pull request to the [sources repository](https://github.com/volumio/volumio-plugins-sources-bookworm). Volumio's CI builds and checks the plugin, and Volumio publishes it. You never upload a package yourself. Updates to a plugin follow the same steps.

Publishing through a pull request is new. If a step does not work for you, tell us in the [Plugins forum](https://community.volumio.com/c/plugins/53).

## Prerequisites

- A [GitHub](https://github.com) account.
- A plugin that passes `npm test` and `volumio-plugin check`, and runs on your own Volumio. See [Test on a Volumio device](/plugins/how-to/test-on-a-device).
- For a new plugin: its own function in the [function registry](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json). Volumio keeps one plugin per function. When a plugin for your function exists, improve that plugin. When no function fits, propose your plugin in the [Plugins forum](https://community.volumio.com/c/plugins/53): say what it does and which services it calls.

## 1. Fork the sources repository

On GitHub, fork [volumio-plugins-sources-bookworm](https://github.com/volumio/volumio-plugins-sources-bookworm) and clone your fork.

## 2. Add or update the plugin folder

Each plugin is a folder at the top of the repository, named as the plugin's `id`.

- For a new plugin, copy your plugin's folder there.
- For an update, change the files in the plugin's folder.

Leave out `node_modules`. The CI installs the dependencies itself.

## 3. Raise the version

Raise `version` in `volumio-plugin.json`, or in `package.json` for a plugin without a manifest. Use [semver](https://semver.org): `1.2.0` to `1.2.1` for a fix, `1.3.0` for a new feature. Without a new version, the store keeps the old one.

## 4. Commit the lockfile

When you changed the dependencies, run `npm install` in the plugin folder and commit the `package-lock.json` it writes. The CI installs with `npm ci`, which fails when the lockfile does not match `package.json`.

## 5. Check the plugin

From the plugin folder, run:

```sh
npx --package=@volumio/plugin-sdk volumio-plugin check .
```

Fix every error. Warnings do not block the pull request.

## 6. Open the pull request

Open a pull request from your fork. Keep it to one plugin, and describe what changed for users.

If the plugin needs an account or a token to work, write in the pull request that test credentials are available. A moderator asks for them privately. Never put credentials in the repository.

## 7. Read the CI results

The CI builds one package for each architecture in `arch` and runs the checks. Its findings are in the run summary of the pull request. Each finding names the rule, the file and the line, and says how to fix it. When a check fails, push a fix to the same branch: the CI runs again.

[Troubleshooting](/plugins/troubleshooting) explains each finding.

## After the checks pass

A moderator reviews the pull request and publishes the package the CI built to the beta channel. Users who turn on **Plugins test mode** at `http://<device>/dev` get it. Once the plugin has run well in beta, a moderator moves it to stable, for every user. [From pull request to store](/plugins/concepts/pull-request-to-store) describes each stage.

## Related

- [Plugin rules](/plugins/reference/rules)
- [Changelog](/plugins/changelog), for changes to the SDK and its checks
