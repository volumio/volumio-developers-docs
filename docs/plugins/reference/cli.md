---
title: volumio-plugin CLI
description: The commands of volumio-plugin, the Volumio plugin SDK's command-line tool, with their arguments, options and exit codes.
---

`volumio-plugin` is the command-line tool of the [Volumio plugin SDK](https://github.com/volumio/volumio-plugin-sdk), published on npm as `@volumio/plugin-sdk`. It creates, checks, packages, submits and installs plugins.

## Run a command

Run any command through `npx`, from the plugin's folder:

```sh
npx --package=@volumio/plugin-sdk volumio-plugin <command> [arguments] [options]
```

The CLI needs Node.js 20 or later. `--help`, `-h` or `help` prints the usage.

| Command | Does |
| --- | --- |
| [`init`](#init) | Creates a new plugin from a template |
| [`check`](#check) | Runs the gates G1 and G2 on a plugin folder |
| [`package`](#package) | Builds the plugin package and runs every gate on it |
| [`submit`](#submit) | Sends the plugin to the plugin store |
| [`arch`](#arch) | Prints the architectures the plugin declares |
| [`deploy`](#deploy) | Installs the plugin on a Volumio device and starts it |
| [`logs`](#logs) | Prints a Volumio device's log as it is written |

## `init`

Creates a new plugin in a folder that does not exist or is empty. The plugin runs on Volumio and passes every check.

```sh
volumio-plugin init <dir> --id <id> --type <type> --function <function> --title <title> --description <text> [--author <name>] [--template <name>] [--skip-install]
```

| Option | Required | Value |
| --- | --- | --- |
| `<dir>` | Yes | The folder to create |
| `--id` | Yes | The plugin's id: 2 to 64 letters, digits and underscores, starting with a letter or a digit. No hyphens. |
| `--type` | Yes | `audio_interface`, `music_service`, `system_controller`, `system_hardware` or `user_interface` |
| `--function` | Yes | An id from the [function registry](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json), or a new id in lowercase words joined by hyphens |
| `--title` | Yes | The name shown in the store and the UI, 80 characters at most |
| `--description` | Yes | What the plugin does, in one sentence |
| `--author` | No | The author in `package.json`, which the store shows, and the name in `LICENSE`. Default: `The <title> authors`, which `check` reports with `G1.author` |
| `--template` | No | `generic`, `music_service` or `service`. Default: `music_service` for a `music_service`, `generic` for every other type. `service` is for a plugin of any type whose long-running program is a systemd unit |
| `--skip-install` | No | Skips `npm install`, so no `package-lock.json` is written |

A `music_service` gets the music service template, with Browse, play and search. Every other type gets the generic template. [Plugin files](/plugins/reference/plugin-files) lists the files.

## `check`

Runs gate G1, on the manifest and the required files, and gate G2, on the code that ships, `install.sh` and `uninstall.sh`. Exits with 1 when any error is found.

```sh
volumio-plugin check [plugin-dir ...] [--built] [--json]
```

| Option | Value |
| --- | --- |
| `plugin-dir` | One or more plugin folders. Default: the current folder |
| `--built` | Checks a built package instead of the source. Adds `G1.main` and `G1.file.i18n` |
| `--json` | Prints the result as JSON |

The first line counts the errors and warnings. Each finding has a severity, a rule id, a place and a fix:

```txt
✖ hello_volumio: 1 error, no warnings
  error   G2.js.console-log  index.js:82  console.log bypasses the Volumio logger
        fix: Log through this.logger
```

| Severity | Meaning |
| --- | --- |
| `error` | Blocks the submission |
| `warning` | Reported, does not block |
| `todo` | A field a plugin without `volumio-plugin.json` can add |

A folder without `volumio-plugin.json` is read from its `package.json`. ShellCheck and gitleaks run only when they are installed. When one is missing, the last line says so: `Not checked here: ShellCheck and gitleaks are not installed`. The CI always has them. [Plugin rules](/plugins/reference/rules) lists every rule.

## `package`

Builds the plugin package for the architecture of the computer it runs on, when the manifest declares it, and runs every gate on the result. Otherwise it builds for the first architecture the manifest declares: on an arm64 Mac, a plugin that declares `armhf` and `amd64` is built for `armhf`. G3 still stops a native module built for the wrong architecture. The CI runs it for each architecture, inside Volumio's build container.

```sh
volumio-plugin package [plugin-dir] [--out <dir>] [--arch <arch>] [--report-only]
```

| Option | Value |
| --- | --- |
| `plugin-dir` | The plugin folder. Default: the current folder |
| `--out` | The folder to write to. Default: `dist-plugin` |
| `--arch` | Builds for this architecture, which the manifest must declare: `armhf` or `amd64` |
| `--report-only` | Exits with 0 even when a gate finds an error |

`package` copies the plugin without `.git`, `.github`, `.gitignore`, `node_modules`, test folders, the `--out` folder, and `AGENTS.md`, `CLAUDE.md` and `VOLUMIO_API.md`, which are for you and your coding agent. It runs `npm run build` when the plugin has one. Then it installs the production dependencies and runs G1 with `--built`, G2 and G3. It writes three files:

| File | Holds |
| --- | --- |
| `<id>-<version>-<arch>.zip` | The package |
| `<id>-<version>-<arch>.zip.sha256` | The package's SHA-256 checksum |
| `<id>-<version>-<arch>.provenance.json` | The source repository and commit, the workflow run, the SDK version, every finding, and each file outside `node_modules` that is not text, with its SHA-256 and, for an ELF file, its architecture |

The same commit always gives the same zip: files are sorted and share one modification time. That time is the commit time, or `SOURCE_DATE_EPOCH` when it is set. Outside a git checkout, `package` uses the current time and warns that the zip is not reproducible.

## `submit`

Checks the plugin, zips its source and sends it to the plugin store. The store opens the pull request on the sources repository.

```sh
volumio-plugin submit [plugin-dir]
```

| Argument | Value |
| --- | --- |
| `plugin-dir` | The plugin folder. Default: the current folder |

| Variable | Holds |
| --- | --- |
| `VOLUMIO_STORE_EMAIL` | The MyVolumio email. Skips the prompt |
| `VOLUMIO_STORE_PASSWORD` | The MyVolumio password. Skips the prompt |

The command runs in this order:

1. It runs `check`, prints its warnings, and stops on any blocking finding or when the plugin has no `volumio-plugin.json`.
2. It scans the plugin source for secrets.
3. It zips the plugin source. It leaves out the files git ignores, `node_modules/`, `.git/`, `.github/`, `*.zip`, `.env*`, `.npmrc`, `dist-plugin/`, `.DS_Store`, `.vscode/`, `.idea/` and `.claude/`.
4. It asks for the MyVolumio email and password and sends them to the Volumio plugin store, which signs in to MyVolumio for you. Nothing is saved.
5. It sends the plugin to the store and prints `✔ <id> <version> submitted`, and the address of the pull request.

[Publish your plugin](/plugins/how-to/publish) describes the whole path. On a Volumio device, `volumio plugin submit` works inside a committed, pushed clone of a fork of the sources repository, and its last line asks you to open a pull request: the store opens it, so do not.

## `arch`

Prints the architectures in the manifest's `arch` field, as JSON.

```sh
volumio-plugin arch [plugin-dir]
```

```txt
["armhf","amd64"]
```

## `deploy`

Installs the plugin on a Volumio device of the local network and starts it, as the web UI would. No SSH is needed.

```sh
volumio-plugin deploy <device> [plugin-dir] [--arch <arch> | --zip <zip>]
```

| Option | Value |
| --- | --- |
| `<device>` | The device's IP address, such as `192.168.1.20`. A `.local` name such as `volumio.local` does not resolve on every computer |
| `plugin-dir` | The plugin folder. Default: the current folder |
| `--arch` | Builds for this architecture, when the device's is not your computer's. The manifest must declare it |
| `--zip` | Installs this package instead of building one. Use it for a plugin with native modules |

`deploy` builds the package, serves it from your computer, and asks the device to install it. Then it reboots the device and starts the plugin. It prints the lines the device logged about the plugin, and every warning and error, then how many other lines it left out. A plugin already on the device is updated and keeps its settings. When the plugin did not start, `deploy` prints the whole log and exits with 1. When it cannot reach the device, the error says what to check.

## `logs`

Prints a Volumio device's log as it is written.

```sh
volumio-plugin logs <device> [--seconds <n>]
```

| Option | Value |
| --- | --- |
| `<device>` | The device's address |
| `--seconds` | Stops after this many seconds. Default: runs until Ctrl+C |

## Related

- [Test on a Volumio device](/plugins/how-to/test-on-a-device)
- [Troubleshooting](/plugins/troubleshooting)
