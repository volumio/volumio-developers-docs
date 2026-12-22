---
title: From submission to store
description: A Volumio plugin with volumio-plugin.json reaches the plugin store through a submission. The store opens a pull request on the sources repository, Volumio's CI builds and checks it, and publishes it to the beta channel.
---

A plugin with `volumio-plugin.json` reaches the plugin store only through a submission: `volumio-plugin submit` from a computer with the plugin SDK, or `volumio plugin submit` on a Volumio device. The store opens a pull request on the [sources repository](https://github.com/volumio/volumio-plugins-sources-bookworm). The pull request and its commit are made by the store's GitHub app; they carry no email address of yours. Volumio's CI builds the plugin from that pull request and runs the same checks as `volumio-plugin check`. When the CI is green, the pull request merges and the CI publishes the plugin to the beta channel. Volumio moves a plugin to stable. Users of such a plugin always install the package the CI built, never the zip you sent. A plugin with only `package.json` goes from a device with `volumio plugin submit`, without a pull request or CI.

A pull request opened by hand is not merged automatically. Its comment says `Plugins come in through volumio plugin submit or volumio-plugin submit; a maintainer can still merge this by hand.`

## The path of a release

1. You submit the plugin. The store holds the new version as pending. Users do not see it. From a device, find the pull request by its branch `submit/<id>` in the sources repository.
2. The store opens the pull request. It changes one plugin folder in the sources repository, with a higher `version`.
3. The CI builds the plugin. It builds one package for each architecture the plugin lists, inside Volumio's build container: Debian Bookworm and Node.js 20.
4. The CI runs the gates. Each gate is a group of checks. The findings appear in the run summary of the pull request.
5. The automatic checks run. They look at the folders the pull request changes, the plugin id, the version and the findings on what runs as root. When a check fails, the pull request stays open with a comment that says why, as the section on automatic checks shows.
6. The pull request merges, by itself or by a maintainer.
7. After every merge, the CI builds the plugin again from `master`, runs the gates again and publishes one package for each architecture to the beta channel. It comments on the pull request: `Published to beta:` and the result, or `Publishing failed:` and the last lines of the log. When the build or its gates fail, the comment is `Publishing failed: the build or its gates failed.` When the build or the download does not finish, it is `Publishing failed: the build or the download did not finish.` When a later merge of the same plugin superseded the version, the comment starts with `Not published: a later merge of this plugin superseded this version.` and the later pull request publishes. When the store already has the version, or a newer one, the comment starts with `Not published:` and the reason. Each comment links to the run.
8. A Volumio moderator reads the release and moves it to stable. Once it has run well in beta, every user gets it.

## Owners

The owner of a plugin in the store is the MyVolumio account that submitted it. Later submissions need the owner or a contributor.

A plugin that came in through a pull request before is claimed by the first account that submits it. That first pull request waits for a maintainer. The account becomes the owner once the maintainer merges it and the CI publishes it. While a claim waits, other accounts get `<id> waits for the first submission of another account.`

## When the CI fails

A pull request with a gate error stops at step 4. Warnings do not stop it. The version stays pending and hidden. Fix the plugin and submit it again with the fix: the same pull request is updated.

## When a pull request is not merged

The automatic checks leave one comment that starts with `Automatic merge skipped:`. A maintainer then reviews the pull request. When the maintainer merges it, the CI publishes it as in step 7.

| Reason | What to do |
| --- | --- |
| `No single open pull request for this commit.` | Wait for a maintainer. |
| `The pull request is a draft.` | Wait for a maintainer. |
| `The pull request changes more than one plugin folder, or files outside a plugin folder.` | Wait for a maintainer. |
| `The plugin in <folder> on master cannot be read; a maintainer must merge.` | Wait. A Volumio maintainer fixes it. |
| `The CI did not build <folder> for <architectures>.` | Open the run of the pull request and fix the build for those architectures. Every architecture the plugin lists must build. Submit again. |
| `package.json lacks <fields>.` | Add the fields the comment lists to `volumio-plugin.json` and submit again. |
| `The build has findings on what runs as root: <rules>.` | Fix the findings the run summary lists for those rules and submit again, or wait for a maintainer to review them. |
| `The findings of the build cannot be read.` | Wait for a maintainer, or submit again to run the checks again. |
| `The store did not answer; a maintainer can merge by hand.` | Wait for a maintainer, or submit again to run the checks again. |
| `The plugin id <id> is already used.` | Choose another id for a new plugin. If your plugin is already in the sources repository in a folder with another name, wait for a maintainer. |
| `The plugin id changed from <old> to <new>.` | Keep the id of the plugin. |
| `Version <version> is not a valid version.` | Use a [semver](https://semver.org) version, such as `1.2.1`. |
| `Version <version> is not greater than <version>.` | Raise `version` above the one on `master`. |
| `Version <version> is already in the store.` | Raise `version` above the newest one in the store. |
| `Version <version> is not greater than <version> in the store.` | Raise `version` above the newest one in the store. |

When the automatic checks cannot finish, the comment is `Automatic merge failed. A maintainer will review this pull request.` and a link to the run. Wait for a maintainer.

## Gates

A gate is a group of automatic checks. Each check reports a finding with a rule id, such as `G2.js.console-log`, and a line that says how to fix it.

| Gate | Checks | Runs on every submission |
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

For a plugin with `volumio-plugin.json`, the package users install is the one the CI built from public source. Anyone can read what the plugin does, and the package matches the source. A package installed by hand or over SSH skips the checks, so it is for development only.

## Related

- [Publish your plugin](/plugins/how-to/publish)
- [Plugin rules](/plugins/reference/rules)
- [Troubleshooting](/plugins/troubleshooting)
