---
title: Plugin files
description: Every file of a Volumio plugin, what it holds and who reads it, and every field of the volumio-plugin.json manifest with its type and allowed values.
---

A Volumio plugin is a folder of files. This page lists each file `volumio-plugin init` writes, then every field of the manifest, `volumio-plugin.json`.

## Files

| File | Holds | Read by |
| --- | --- | --- |
| `volumio-plugin.json` | The manifest: id, version, type, function, permissions, system packages, hosts. See [Manifest fields](#manifest-fields). | The SDK, the CI, moderators |
| `package.json` | The npm dependencies and scripts, and a copy of the manifest fields Volumio reads | npm and Volumio |
| `package-lock.json` | The exact version of each dependency | npm, during the build |
| `index.js` | The plugin: the class Volumio creates and calls. See [index.js methods](/plugins/reference/index-js). | Volumio |
| `config.json` | Each setting with its type and default value | Volumio, which copies it to the device the first time |
| `UIConfig.json` | The settings page. See [UIConfig.json](/plugins/reference/uiconfig-json). | `getUIConfig` in `index.js` |
| `i18n/strings_<language>.json` | The text the user reads, one file per language. `strings_en.json` is required. | `index.js` and `getUIConfig` |
| `install.sh` | A script Volumio runs as root when it installs the plugin | Volumio |
| `uninstall.sh` | A script Volumio runs as root when it removes the plugin | Volumio |
| `test/` | Tests that run the plugin against a fake Volumio, `test/volumio.js` | `npm test` |
| `README.md` | What the plugin does and how to set it up | Users, moderators |
| `LICENSE` | The licence, MIT by default | Users, moderators |
| `AGENTS.md`, `VOLUMIO_API.md`, `CLAUDE.md` | Instructions for coding agents. See [Build with your AI agent](/plugins#build-with-your-ai-agent). | Coding agents |
| `catalog.json` | Placeholder tracks, in a `music_service` only | `index.js` of the template |

A plugin can also ship a `requiredConf.json`, with the same shape as `config.json`. Each time Volumio loads the plugin, it writes every value of `requiredConf.json` into the saved settings, over what the user saved.

## package.json

`package.json` holds `dependencies`, `devDependencies`, `scripts` and `main`. `main` is `index.js`. `volumio-plugin init` and `volumio-plugin check` write `name`, `version`, `description`, `license`, `engines.volumio` and `volumio_info` from `volumio-plugin.json`. Change them in `volumio-plugin.json`, not in `package.json`. Volumio reads those fields from `package.json`.

A plugin written before the SDK has only a `package.json`, with its metadata under `volumio_info`. It keeps working, and `volumio-plugin check` reads it.

## install.sh and uninstall.sh

Volumio runs both scripts as root with `sh`, which is dash on Volumio. The shebang line is ignored.

- Use POSIX shell only. Make `set -eu` the first command of `install.sh`. Do not use `pipefail`, which dash does not have.
- Install system packages only as `apt-get install -y <package>`, each listed in `system.apt`. `uninstall.sh` may remove them with `apt-get remove -y <package>`.
- End `install.sh` with `echo "plugininstallend"` and `uninstall.sh` with `echo "pluginuninstallend"`. Volumio waits for these lines to know the script finished.

The template's `install.sh`:

```sh title="install.sh"
#!/bin/sh
# Volumio runs this with sh (dash) as root: POSIX sh only, no pipefail.
set -eu
echo "plugininstallend"
```

## Manifest fields

`volumio-plugin.json` is validated against the [manifest schema](https://github.com/volumio/volumio-plugin-sdk/blob/main/schema/manifest.schema.json). It takes only the fields below.

| Field | Required | Type | Value |
| --- | --- | --- | --- |
| `id` | Yes | string | The plugin's folder name on the device. 2 to 64 letters, digits and underscores, starting with a letter or a digit. No hyphens. |
| `version` | Yes | string | A semver version, such as `1.2.0` |
| `type` | Yes | string | `audio_interface`, `music_service`, `system_controller`, `system_hardware` or `user_interface` |
| `function` | Yes | string | An id from the [function registry](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json), or a new id in lowercase words joined by hyphens |
| `title` | Yes | string | The name shown in the store and the UI. 1 to 80 characters. |
| `description` | Yes | string | What the plugin does |
| `engines` | Yes | object | `volumio`: a semver range, such as `>=4.0.0 <5.0.0`. `api`: `"1"`, the plugin API Volumio 4 runs. |
| `arch` | Yes | array | The architectures to build for: `armhf`, `amd64`. At least one. |
| `hardware` | No | array | The hardware the plugin needs to start: `audio`, `board`, `display`, `gpio`, `i2c`, `ir`, `spi`, `uart`, `usb`. G4's sandbox has none: a plugin that lists it and does not start there gets a warning, not an error. |
| `exclude` | No | array | Paths in the plugin folder that do not ship, such as the screenshots of the README. A folder leaves out everything in it. The build and the checks do not see them either. |
| `permissions` | Yes | array | What the plugin does through Volumio. See [Permissions](#permissions). Can be empty. |
| `license` | Yes | string | An [SPDX identifier](https://spdx.org/licenses/), such as `MIT` |
| `icon` | No | string | A Font Awesome class, such as `fa-puzzle-piece` |
| `changelog` | No | string | What changed in this version |
| `bootPriority` | No | integer | The start group at boot, 1 to 100. Default: 100. |
| `network` | No | array | Every host the plugin connects to, such as `api.example.com` or `*.example.com` |
| `system` | No | object | What the plugin adds to the system. See [System](#system). |
| `settings` | No | string | The path of a settings schema file, relative to the plugin folder |
| `test` | No | object | `credentials`: the names of the test credentials the plugin needs. `scenarios`: the path of a test scenarios file. |

### Permissions

| Permission | The plugin |
| --- | --- |
| `playback` | Plays audio |
| `browse-source` | Adds an entry to Browse |
| `broadcast` | Sends messages to every open Volumio UI |
| `ui:toast` | Shows toasts |
| `ui:modal` | Opens modal windows |
| `aampp` | Processes audio through [AAMPP](/AAMPP/aampp-overview), Volumio's audio processing pipeline. `package` sets `has_alsa_contribution` from it, without which Volumio leaves the plugin's ALSA snippets out of the chain |
| `spectrum` | Reads the audio spectrum |
| `plugin:<type>.<id>` | Calls methods of another plugin, such as `plugin:music_service.mpd` |

Volumio does not enforce permissions. Apart from `aampp`, they only tell users and moderators what the plugin does.

### System

The review reads `network` and `system`, and the store shows them. No check compares them with what the plugin does, except `system.binaries`.

| Field | Type | Value |
| --- | --- | --- |
| `system.apt` | array | The Debian packages `install.sh` installs, each named in full |
| `system.services` | array | The systemd units the plugin installs, of any type, such as `my-daemon.service` or `my-daemon.timer` |
| `system.writes` | array | The absolute paths outside the plugin folder that the plugin writes. A file that ships in Volumio, such as `/boot/config.txt`, is listed by its full path. A folder that ships cannot be listed |
| `system.binaries` | array | Every ELF file and `.deb` the package ships outside `node_modules`. Each entry has `path`, relative to the plugin folder, and `sha256` with one digest per architecture. With `url`, one `https://` address per architecture, the build downloads the file to `path`; without it, the file is in the plugin folder. `G2.binary` checks this field |

### Example

The manifest `volumio-plugin init` writes for a `music_service`:

```json title="volumio-plugin.json"
{
  "id": "my_service",
  "version": "0.1.0",
  "type": "music_service",
  "function": "web-radio",
  "title": "My Service",
  "description": "Plays My Service on Volumio",
  "icon": "fa-puzzle-piece",
  "engines": { "volumio": ">=4.0.0 <5.0.0", "api": "1" },
  "arch": ["armhf", "amd64"],
  "permissions": ["ui:toast", "browse-source", "playback"],
  "license": "MIT"
}
```

## Related

- [How a plugin runs](/plugins/concepts/how-a-plugin-runs)
- [Plugin rules](/plugins/reference/rules)
