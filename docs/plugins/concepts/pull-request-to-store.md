---
title: From pull request to store
description: Every Volumio plugin reaches the plugin store through a pull request to the sources repository. Volumio's CI builds and checks it, merges it when the checks pass, and publishes it to the beta channel.
---

Every plugin reaches the plugin store through a pull request to the [sources repository](https://github.com/volumio/volumio-plugins-sources-bookworm). Volumio's CI builds the plugin from that pull request and runs the same checks as `volumio-plugin check`. When the CI is green and the automatic checks pass, the pull request merges by itself. The CI then builds the plugin again from `master` and publishes it to the beta channel. Volumio moves a plugin to stable. You never upload a package yourself.

The CI runs only on a pull request that changes a `volumio-plugin.json`. A pull request for a plugin with only a `package.json` gets no CI: a maintainer reviews it and merges it by hand.

## The path of a release

1. You open a pull request. It changes one plugin folder in the sources repository, with a higher `version`. The first pull request from a new contributor waits until a maintainer approves its CI run.
2. The CI builds the plugin. It builds one package for each architecture the plugin lists, inside Volumio's build container: Debian Bookworm and Node.js 20.
3. The CI runs the gates. Each gate is a group of checks. The findings appear in the run summary of the pull request.
4. The automatic checks run. They look at the folders the pull request changes, the plugin id, the author, the version and the findings on what runs as root. When a check fails, the pull request stays open with a comment that says why, as the next section shows.
5. The pull request merges.
6. The CI builds the plugin again from `master`, runs the gates again and publishes one package for each architecture to the beta channel. It comments on the pull request: `Published to beta:` and the result, or `Publishing failed:` and the last lines of the log. When the build or its gates fail, the comment is `Publishing failed: the build or its gates failed.` When the build or the download does not finish, it is `Publishing failed: the build or the download did not finish.` When a later merge of the same plugin superseded the version, the comment starts with `Not published: a later merge of this plugin superseded this version.` and the later pull request publishes. Each comment links to the run.
7. A Volumio moderator reads the release and moves it to stable. Once it has run well in beta, every user gets it.

A pull request with a gate error stops at step 3. Warnings do not stop it.

A new plugin is visible in the beta channel as soon as it is published. A plugin that the store already holds unverified, from an earlier submit, stays hidden until a Volumio moderator verifies it.

## When a pull request is not merged

The automatic checks leave one comment that starts with `Automatic merge skipped:`. A maintainer then reviews the pull request.

| Reason | What to do |
| --- | --- |
| `No single open pull request for this commit.` | Open one pull request for the change. |
| `The pull request is a draft.` | Mark the pull request ready for review. No comment is posted for a draft. Marking it ready for review runs the checks again. |
| `The pull request changes more than one plugin folder, or files outside a plugin folder.` | Split the change into one pull request for each plugin folder, with no other files. |
| `The plugin in <folder> on master cannot be read; a maintainer must merge.` | Wait. A Volumio maintainer fixes it. |
| `The CI did not build <folder> for <architectures>.` | Open the run of the pull request and fix the build for those architectures. Every architecture the plugin lists must build. |
| `<user> has no merged commit in <folder> and no write access.` | Wait for a maintainer. Only an author of the plugin or a maintainer merges a change to an existing plugin. |
| `The build has findings on what runs as root: <rules>.` | Fix the findings the run summary lists for those rules, or wait for a maintainer to review them. |
| `The findings of the build cannot be read.` | Wait for a maintainer, or push again to run the checks again. |
| `The store did not answer; a maintainer can merge by hand.` | Wait for a maintainer, or push again to run the checks again. |
| `The plugin id <id> is already used.` | Choose another id for a new plugin. |
| `The plugin id changed from <old> to <new>.` | Keep the id of the plugin. |
| `Version <version> is not a valid version.` | Use a [semver](https://semver.org) version, such as `1.2.1`. |
| `Version <version> is not greater than <version>.` | Raise `version` above the one on `master`. |
| `Version <version> is already in the store.` | Raise `version` above the newest one in the store. |
| `Version <version> is not greater than <version> in the store.` | Raise `version` above the newest one in the store. |

When the automatic checks cannot finish, the comment is `Automatic merge failed. A maintainer will review this pull request.` and a link to the run. Wait for a maintainer.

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

Each plugin has a function, such as `tidal` or `web-radio`, from the [function registry](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json). When a plugin for your function already exists, consider improving it before you publish another one. When no function fits your plugin, use a new id in lowercase words joined by hyphens, such as `my-radio`, in the manifest: nothing else is needed. The build writes the function into `package.json`, for Volumio to run one plugin per function on a device.

### Duplicates

Several plugins can cover one function, and all of them stay in the store. For each function, the registry lists the plugin Volumio recommends under `plugin` and the others under `duplicates`. `plugin: null` means Volumio has not picked one yet.

## Beta and stable channels

The store has two channels:

| Channel | Who gets it |
| --- | --- |
| Stable | Every Volumio user |
| Beta | Users who turn on **Plugins test mode** at `http://<device>/dev` |

Beta reaches only devices in Plugins test mode, and only from the plugin details dialog. The **Install** and **Update** buttons prefer stable.

## Why Volumio builds the package

The package users install is the one the CI built from public source. Anyone can read what the plugin does, and the package matches the source. A package installed by hand or over SSH skips the checks, so it is for development only.

## Related

- [Publish your plugin](/plugins/how-to/publish)
- [Plugin rules](/plugins/reference/rules)
- [Troubleshooting](/plugins/troubleshooting)
