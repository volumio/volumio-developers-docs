---
title: Plugin rules
description: The 9 principles and 50 rules every Volumio plugin follows, with the check that enforces each rule and whether it runs on every submission today.
---

Every Volumio plugin follows these rules. Each rule names the check that enforces it. Checks whose id starts with G1, G2 or G3 run in `volumio-plugin check` and on every submission. The others belong to gates that do not run yet, so a moderator checks those rules in review. [From submission to store](/plugins/concepts/pull-request-to-store#gates) describes the gates.

:::info Draft
These rules are a draft. Tell us what is wrong, missing or unclear in the [Plugins forum](https://community.volumio.com/c/plugins/53).
:::

## Principles

Every rule comes from one of these principles.

| Principle | What it means |
| --- | --- |
| A function for every plugin | Each plugin declares its function in its manifest: an id from the registry when one fits, or a new one. Several plugins can share a function and can all be installed; Volumio runs one of them at a time. When a plugin for your function exists, consider improving it first. |
| Propose before you build | A new plugin starts with a short proposal in the forum: what it does, its function, the services it calls. You can build while the proposal is discussed. |
| Volumio stays up | A plugin never crashes Volumio, even when its service stops working or the network is not ready. It reports the error, retries when the network is back, and stops cleanly. |
| Only add, never modify | A plugin adds files and packages of its own. It never removes what ships in the Volumio image, changes a file that ships only when it declares it, and never touches another plugin's files. Uninstall removes what install added and puts back what it changed. |
| Everything in the package | Dependencies ship inside the plugin, built for each architecture. System packages come only from APT. |
| Declare what you do | Every host, system package, service, file outside the plugin folder and permission is listed in `volumio-plugin.json`. |
| Built by Volumio | The package users install is built by Volumio's CI from your submission. Installing by hand or over SSH is for development only. |
| Checks, not opinions | Every rule has a check that says how to fix it. A plugin cannot switch a check off. |
| Plain for users | Every text the user sees is translatable, with English first. Settings use Volumio's settings page. |

## Manifest

| Rule | Check | Runs today |
| --- | --- | --- |
| The plugin has a `volumio-plugin.json` that matches the schema, with no other fields | `G1.schema`, `G1.manifest-fields` | Yes |
| `function` says what the plugin does: an id from the function registry when one fits, or a new one. Volumio starts one plugin per function on a device | Volumio | No |
| `engines.volumio` is a semver range, and `engines.api` is `"1"` | `G1.engines`, `G1.schema` | Yes |
| The plugin has a README and a licence file: `LICENSE`, `LICENSE-MIT`, `COPYING`, `UNLICENSE` or a `LICENSES/` folder | `G1.file.readme`, `G1.file.license` | Yes |
| The built package has `main` set to `index.js`, and an `i18n/strings_en.json` | `G1.main`, `G1.file.i18n` | Yes |
| Every host the plugin connects to, streams included, is listed in `network`. The review reads the list, and the store shows it | Review | Yes |
| A plugin that needs hardware to start lists it in `hardware`: `audio`, `board`, `display`, `gpio`, `i2c`, `ir`, `spi`, `uart` or `usb`. G4's sandbox has none: a plugin that lists it and does not start there gets a warning, any other plugin an error | `G4.start` | No |
| `version` (semver) goes up with each release | Review | Yes |
| `package.json` has an `author` and the plugin a `changelog`, and neither is the text `init` writes: `The <title> authors`, or `First release` past version 0.1.0. The store shows both. A warning | `G1.author`, `G1.changelog` | Yes |

## Code

| Rule | Check | Runs today |
| --- | --- | --- |
| Log with `this.logger`, never `console.log` | `G2.js.console-log` | Yes |
| Run a program with `execFile` or `spawn` and its arguments as a list. No `exec`, no `shell: true`. A value from the settings never reaches a shell. Taking `exec` from `child_process` is the finding, under any name (`util.promisify(exec)` included) | `G2.js.shell` | Yes |
| No blocking calls: no `execSync`, `execFileSync` or `spawnSync`, under any name, and no synchronous network calls. They freeze playback and the UI | `G2.js.sync-exec`; network calls: G8 | Yes |
| No `process.exit`, and no process-wide `uncaughtException` or `unhandledRejection` handlers | `G2.js.process-exit`, `G2.js.global-handler` | Yes |
| Never replace a Volumio method (`this.commandRouter.something = ...`) | `G2.js.command-router-override` | Yes |
| No private key or service token in any file the package ships. A key the service needs is typed by the user in the settings. A string that only looks random is a warning | `G2.secret` | Yes |
| Inline `eslint-disable` comments, `# shellcheck disable` directives and `.shellcheckrc` are ignored | All gates | Yes |
| A long-running program runs as a systemd unit the plugin declares in `system.services`, never as a child process of the plugin | G8 | No |
| No password piped into sudo (`echo volumio \| sudo -S`) | `G2.shell.sudo-stdin` | Yes |

## install.sh and uninstall.sh

The checks read every JavaScript file the package ships, and both scripts.

| Rule | Check | Runs today |
| --- | --- | --- |
| POSIX `sh`, because Volumio runs both scripts with dash: no `pipefail`, no ShellCheck warnings | `G2.shell.pipefail`, `G2.shellcheck.*` | Yes |
| `install.sh` makes `set -eu` its first command, never turns it off with `set +e`, and has no `\|\| true`. `uninstall.sh` may go on past what is already gone | `G2.shell.set-e`, `G2.shell.or-true` | Yes |
| System packages only as `apt-get update` and `apt-get install -y <package>`, each named in full and listed in `system.apt`; `uninstall.sh` may `apt-get remove` or `purge` them. No upgrade, no other removal, no `apt-mark`, no `apt-key`, and no other package manager: npm, pip, gem, cargo, go, snap, flatpak, `dpkg -i`. The exception is `dpkg -i` of a `.deb` the package ships and `system.binaries` lists. Queries such as `dpkg --print-architecture` are fine | `G2.shell.package-manager` | Yes |
| Each download is saved to a file and checked: with `sha256sum -c` against a digest written in the script or a checksum file shipped in the plugin, never one downloaded beside it unless its signature is checked; or with a signature check against a key the plugin ships. A download is never piped to a shell. A plugin in the SDK's [`registry/dynamic-binaries.json`](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/dynamic-binaries.json), whose vendor publishes with no version and no checksum, may download from that vendor without a check | `G2.shell.download` | Yes |
| Every ELF file and `.deb` outside `node_modules` is listed in `system.binaries`, and ships with the sha256 its entry gives for the architecture. Both are warnings for now | `G2.binary.undeclared`, `G2.binary.sha256` | Yes |
| Never write a sudoers rule. `uninstall.sh` may remove one an older version wrote. See [Privileged commands](/plugins/how-to/privileged-commands) | `G2.shell.sudoers` | Yes |
| Never remove a file or package that ships in the Volumio image, nor change another plugin's files. A file that ships and that the plugin changes (`/boot/config.txt`, `/etc/asound.conf` and the like) is listed in `system.writes` by its full path. A folder that ships cannot be listed | Review | Yes |
| Uninstall removes the files and units install added, and puts back the files it changed. Packages may stay: another plugin may need them. What the plugin added under `/data/INTERNAL`, the user's storage that Volumio shares on the network as Internal Storage, may stay: keep the user's backups, fonts and images there. The sandbox lists what the uninstall left, for the review | Review | Yes |

## Dependencies

| Rule | Check | Runs today |
| --- | --- | --- |
| `package-lock.json` is committed | `G3.lockfile` | Yes |
| No high or critical `npm audit` advisory in the production dependencies | `G2.audit` | Yes |
| Every production dependency has a licence. GPL-family and unknown licences are flagged | `G2.licence.*` | Yes |
| Dependencies ship inside the package. Native modules are built for every architecture in `arch` | `G3.native-arch` | Yes |
| Nothing is downloaded at runtime without a pinned version and a checksum. A plugin on the SDK's [`registry/dynamic-binaries.json`](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/dynamic-binaries.json), whose vendor publishes its build with no version and no checksum, may fetch that build at runtime from the listed host, over https | G8 | No |

## Plugin API

| Rule | Check | Runs today |
| --- | --- | --- |
| Every method Volumio calls returns a kew promise: no `async` method, no native `Promise` | `G2.js.async-method` | Yes |
| `onVolumioStart` and `onStart` resolve within seconds and do long work afterwards. At boot Volumio waits 30 seconds for all plugins | G5 | No |
| The plugin acts only between `onStart` and `onStop`. `onStop` releases everything: timers, sockets, child processes, Browse entries | G5 | No |
| Never `require` Volumio's own code (`/volumio/app/...`). The one module taken from Volumio is `v-conf`, as `require('/volumio/node_modules/v-conf')`: it is GPL-3.0, so the plugin ships no copy | `G2.js.volumio-require` | Yes |
| Every text the user sees is an i18n key, with English always present. No placeholder title, description or README | G8 | No |
| A `music_service`'s URIs start with `music_service/<id>`. `search` never rejects and puts a time limit on each request | G7 | No |
| The plugin does not depend on the network being ready at start. A login retries when the network is back | G5 | No |
| A Browse source has an icon: a 512×512 PNG of the logo in white on a transparent background, named by `albumart: '/albumart?sourceicon=<type>/<id>/<file>.png'` | `G1.browse-icon` | Yes |
| A plugin that makes the device visible to other apps uses the player name set in System settings, exactly as written, follows a rename at once and adds no setting for the name. `G2.js.system-name` warns on every plugin that reads the name and registers no `system.name` callback | `G2.js.system-name`, `G1.name-setting` | Yes |
| A plugin whose app has its own volume keeps it and Volumio's volume in step, both ways | Review | Yes |

## Audio

| Rule | Check | Runs today |
| --- | --- | --- |
| A plugin that changes the audio path passes Volumio's audio test with Fusion DSP on, in every audio format | G6 | No |

A spectrum or VU meter reads the audio through [AAMPP](/AAMPP/using-aampp), like any plugin that processes it.

## Behaviour on a device

G4 and G5 run in a sandbox: a Volumio release in a container, of the package's architecture, armhf or amd64. An error stands only when a second run shows it too. G6 and G7 run on Volumio devices.

| Rule | Check | Runs today |
| --- | --- | --- |
| Volumio installs the plugin, starts it, and uninstalls it. The sandbox also lists what the install changed and what the uninstall left: the author and the review read the lists, and no check judges them | G4 | No |
| The plugin survives losing the network while it runs, starts without it, and survives a service that stops answering, without taking Volumio down. No process is left after stop | G5 | No |
| An audio plugin plays audio correctly | G6 | No |
| The plugin installs, plays, updates and uninstalls on each Volumio product family | G7 | No |
| The plugin reaches the quality score for its code, error handling, settings page, network use and disk use | G8 | No |

## Publishing

| Rule | Check | Runs today |
| --- | --- | --- |
| Every release goes through a submission to the plugin store. Volumio's CI builds it and Volumio publishes it | CI | Yes |
| A plugin that needs an account or a token comes with test credentials, sent privately | Review | Yes |
| Each plugin folder in the sources repository is named after the plugin id, and commits no `node_modules`: the CI installs the dependencies | CI | Yes |

## Plugins already in the store

A rule that plugins already in the store break is a warning for every plugin, new or published, until Volumio makes it an error. A secret and a manifest that breaks the schema are errors from the start. The ids `gpio-buttons` and `volumio-stream-watchdog`, published with a hyphen, stay valid.

G4 and G5 make no exception: every finding is an error, for every plugin. A plugin with only a `package.json` cannot declare packages, services, paths or hosts, which the review reads, so it moves to `volumio-plugin.json`.

## Related

- [Troubleshooting](/plugins/troubleshooting) explains each finding and its fix.
- The [AI prompt](/plugins#build-with-your-ai-agent) gives these rules to a coding agent.
