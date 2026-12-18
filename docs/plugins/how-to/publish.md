---
title: Publish your plugin
description: Publish a Volumio plugin to the beta channel of the plugin store with volumio-plugin submit from your computer, or volumio plugin submit on a Volumio device.
---

Publish a plugin by submitting it to the plugin store. The store opens a pull request on the [sources repository](https://github.com/volumio/volumio-plugins-sources-bookworm). Volumio's CI builds and checks it. When the CI is green, the pull request merges and the plugin goes to the beta channel of the plugin store. [From submission to store](/plugins/concepts/pull-request-to-store) describes each step.

## Prerequisites

- A [MyVolumio](https://myvolumio.org) account. The account that submits a plugin owns it.
- A plugin that passes `volumio-plugin check`.
- A [`volumio-plugin.json`](/plugins/reference/plugin-files#manifest-fields). `volumio-plugin submit` needs it. A plugin with only `package.json` goes from a device with `volumio plugin submit`, without a pull request or CI. Move it to `volumio-plugin.json` to get them.

## 1. Set the version

Set `version` in the manifest of the plugin. Use [semver](https://semver.org). A new plugin starts at a version such as `1.0.0`. A change raises it: `1.2.0` to `1.2.1` for a fix, `1.3.0` for a new feature. A version that is already in the store is refused.

## 2. Check the plugin

From the plugin folder, run:

```sh
npx --package=@volumio/plugin-sdk volumio-plugin check .
```

Fix every error. Problems the plugin already had show as warnings.

## 3. Submit the plugin

From the plugin folder, run:

```sh
npx --package=@volumio/plugin-sdk volumio-plugin submit .
```

The command asks for the email and password of your MyVolumio account and sends them to the Volumio plugin store, which signs in to MyVolumio for you. For a script, set `VOLUMIO_STORE_EMAIL` and `VOLUMIO_STORE_PASSWORD` to skip the prompt. Nothing is saved.

When the store accepts the plugin, the command prints `✔ <id> <version> submitted` and the address of the pull request. [`volumio-plugin submit`](/plugins/reference/cli#submit) lists what the command does before it sends, and the files it leaves out, such as the files git ignores and `.claude/`.

The `package.json` that reaches the repository keeps the names in `author`, `contributors` and `maintainers`, and drops `bugs.email` and the `url` of a person, with the `<email>` and `(url)` parts of a name written as a string. An email address in any other field fails the submission. Remove it and submit again.

If the plugin needs an account or a token to work, write it in the plugin's README that test credentials are available. A moderator asks for them privately. Never put credentials in the plugin.

## 4. Read the result

The store holds the new version as pending. Users do not see it. The CI runs on the pull request. When it is green, the pull request merges and the CI publishes the plugin to the beta channel.

When the CI fails, the version stays pending and hidden. Fix the plugin and submit it again: the same pull request is updated. [From submission to store](/plugins/concepts/pull-request-to-store#when-the-ci-fails) says more.

## Submit from a device

`volumio-plugin submit` from a computer is the recommended path. On a Volumio 4 device signed in to MyVolumio, `volumio plugin submit` works inside a committed, pushed clone of a fork of the sources repository:

```sh
volumio plugin submit
```

Its last line asks you to open a pull request. Do not open one: the store opens it. From a device, find the pull request by its branch `submit/<id>` in the sources repository.

## After the merge

The plugin is in the beta channel. Users who turn on **Plugins test mode** at `http://<device>/dev` get it from the plugin details dialog. The **Install** and **Update** buttons prefer stable. A Volumio moderator reads the release and moves it to stable once it has run well in beta.

## Related

- [From submission to store](/plugins/concepts/pull-request-to-store)
- [`volumio-plugin submit`](/plugins/reference/cli#submit)
- [Plugin rules](/plugins/reference/rules)
- [Changelog](/plugins/changelog), for changes to the SDK and its checks
