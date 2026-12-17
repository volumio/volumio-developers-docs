---
title: Publish your plugin
description: Publish a Volumio plugin to the beta channel of the plugin store with a pull request to the sources repository. volumio plugin submit on a Volumio device still works.
---

Publish a plugin with a pull request to the [sources repository](https://github.com/volumio/volumio-plugins-sources-bookworm). Volumio's CI builds and checks it. When the CI is green and the automatic checks pass, the pull request merges and the plugin goes to the beta channel of the plugin store. [From pull request to store](/plugins/concepts/pull-request-to-store) describes each step.

## Prerequisites

- A [GitHub](https://github.com) account, and a fork of [volumio-plugins-sources-bookworm](https://github.com/volumio/volumio-plugins-sources-bookworm).
- A plugin that passes `volumio-plugin check`.

## 1. Add or change the plugin folder

Each plugin is a folder at the top of the repository, named as the plugin id. Your pull request adds or changes one folder. Clone your fork, create a branch, and add the folder of a new plugin or copy your changes into the folder of an existing one:

```sh
git clone https://github.com/<your-user>/volumio-plugins-sources-bookworm.git --depth=1
cd volumio-plugins-sources-bookworm
git checkout -b <your-branch>
```

Change only that one folder. Do not commit `node_modules`.

## 2. Set the version

Set `version` in the manifest of the plugin. Use [semver](https://semver.org). A new plugin starts at a version such as `1.0.0`. A change raises it: `1.2.0` to `1.2.1` for a fix, `1.3.0` for a new feature. A change without a higher version is not merged.

## 3. Check the plugin

From the plugin folder, run:

```sh
npx --package=@volumio/plugin-sdk volumio-plugin check .
```

Fix every error. Problems the plugin already had show as warnings.

## 4. Open the pull request

Commit, push the branch to your fork and open a pull request to the sources repository:

```sh
git add .
git commit -m "<name> <version>: <what changed>"
git push origin <your-branch>
```

Keep the pull request to one plugin folder, and describe what changed for users. The first pull request from a new contributor waits until a maintainer approves its CI run.

If the plugin needs an account or a token to work, write in the pull request that test credentials are available. A moderator asks for them privately. Never put credentials in the repository.

## 5. Read the result

The CI runs on the pull request. When it is green and the automatic checks pass, the pull request merges. The CI then publishes the plugin to the beta channel and comments on the pull request.

When a check fails, the pull request stays open with a comment that starts with `Automatic merge skipped:`. [From pull request to store](/plugins/concepts/pull-request-to-store#when-a-pull-request-is-not-merged) lists each reason and what to do.

## After the merge

The plugin is in the beta channel. Users who turn on **Plugins test mode** at `http://<device>/dev` get it from the plugin details dialog. The **Install** and **Update** buttons prefer stable. A Volumio moderator reads the release and moves it to stable once it has run well in beta.

A new plugin is visible in the beta channel at once. A plugin that the store already holds unverified, from an earlier submit, stays hidden until a Volumio moderator verifies it.

## Publish from a device

`volumio plugin submit` still works for a plugin with a `package.json`. It packages the plugin on a Volumio 4 device signed in to MyVolumio and uploads it to the beta channel. Run it from the plugin folder in a clone of your fork, with the changes committed and pushed. Then open the pull request as above. The CI does not run on it: a maintainer reviews it and merges it by hand.

## Related

- [From pull request to store](/plugins/concepts/pull-request-to-store)
- [Plugin rules](/plugins/reference/rules)
- [Changelog](/plugins/changelog), for changes to the SDK and its checks
