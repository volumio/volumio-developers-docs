---
title: From pull request to store
description: Every Volumio plugin reaches the plugin store through a pull request to the sources repository. Volumio's CI builds and checks it, and Volumio publishes it to the beta channel, then to stable.
---

Every plugin reaches the plugin store through a pull request to the [sources repository](https://github.com/volumio/volumio-plugins-sources-bookworm). Volumio's CI builds the plugin from that pull request and runs the same checks as `volumio-plugin check`. A Volumio moderator then publishes the package the CI built: first to the beta channel, then to stable. You never upload a package yourself.

:::info Not open yet
The CI does not build pull requests yet. Until it does, a plugin already in the store is updated with `volumio plugin submit`, as [Publish your plugin](/plugins/how-to/publish) explains. A new plugin made with the SDK waits for this flow.
:::

## The path of a release

1. You open a pull request. It adds or changes one plugin folder in the sources repository, with a higher `version`.
2. The CI builds the plugin. It builds one package for each architecture in the plugin's `arch` field, inside Volumio's build container: Debian Bookworm and Node.js 20.
3. The CI runs the gates. Each gate is a group of checks. The findings appear in the run summary of the pull request.
4. A moderator reviews the pull request. A moderator reads the change and the findings, and asks for test credentials when the plugin needs an account.
5. Volumio publishes the plugin to the beta channel. Users who turn on the beta channel get it.
6. Volumio moves it to stable. Once it has run well in beta, every user gets it.

A pull request with a gate error stops at step 3. Warnings do not stop it.

## Gates

A gate is a group of automatic checks. Each check reports a finding with a rule id, such as `G2.js.console-log`, and a line that says how to fix it.

| Gate | Checks | Runs on every pull request |
| --- | --- | --- |
| G1 | The manifest and the files every plugin has | Yes |
| G2 | The code, `install.sh` and `uninstall.sh`, secrets, dependencies and their licences | Yes |
| G3 | The build: the lockfile, native modules for each architecture | Yes |
| G4 | That Volumio installs, starts and uninstalls the plugin, in a sandbox: a Volumio release in a container | No |
| G5 | That the plugin survives a lost network or a service that stops answering, in the same sandbox | No |
| G6 | Audio playback, for audio plugins | No |
| G7 | Install, play, update and uninstall on each Volumio product family | No |
| G8 | A review of code quality, error handling and the settings page | No |

G1, G2 and G3 run in `volumio-plugin check` on your computer, the same way as in the CI. Rules that no gate checks yet are part of the moderator's review. [Plugin rules](/plugins/reference/rules) maps every rule to its check.

A plugin cannot switch a check off. `check` ignores inline `eslint-disable` comments, `# shellcheck disable` directives and `.shellcheckrc` files.

## Plugins already in the store

The store holds plugins published before these checks existed. A rule they break is a warning for every plugin until Volumio makes it an error: see [Plugins already in the store](/plugins/reference/rules#plugins-already-in-the-store). G4 and G5 make no exception: their findings are errors for every plugin.

## Functions

Each plugin has a function, such as `tidal` or `web-radio`, from the [function registry](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json). When a plugin for your function already exists, consider improving it before you publish another one. When no function fits your plugin, use a new id in lowercase words joined by hyphens, such as `my-radio`, add it to `registry/functions.json` with a pull request to [volumio-plugin-sdk](https://github.com/volumio/volumio-plugin-sdk), and name it in your plugin's pull request. `check` reports a function outside the registry as a warning, so you can build the plugin while a moderator reviews that pull request.

### Duplicates and Deprecated

Several plugins can cover one function, and all of them stay in the store. For each function, the registry lists the plugin Volumio recommends under `plugin` and the others under `duplicates`. `plugin: null` means Volumio has not picked one yet. The recommendation is used in one place: when a plugin moves to Deprecated, its users are shown the recommended one.

A plugin moves to Deprecated only for one of these causes:

- its author asks;
- it fails the checks and its author does not answer;
- nobody downloaded it in 90 days.

Ranking below another plugin of the same function is never a cause. Neither is the age of the last release: after 24 months without a release, the store shows a notice on the plugin, and nothing more.

A deprecated plugin leaves the catalogue for new installs and keeps working where it is installed. Its users see a notice that points to the recommended plugin.

## Beta and stable channels

The store has two channels:

| Channel | Who gets it |
| --- | --- |
| Stable | Every Volumio user |
| Beta | Users who turn on **Plugins test mode** at `http://<device>/dev` |

## Why Volumio builds the package

The package users install is the one the CI built from public source. Anyone can read what the plugin does, and a moderator knows the package matches the source. A package installed by hand or over SSH skips the checks, so it is for development only.

## Related

- [Publish your plugin](/plugins/how-to/publish)
- [Plugin rules](/plugins/reference/rules)
- [Troubleshooting](/plugins/troubleshooting)
