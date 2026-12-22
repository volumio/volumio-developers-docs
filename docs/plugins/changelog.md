---
title: Changelog
description: Releases of the Volumio plugin SDK, @volumio/plugin-sdk, and changes to the checks every plugin pull request runs.
---

Releases of the [Volumio plugin SDK](https://github.com/volumio/volumio-plugin-sdk), newest first. The SDK is in beta: each release follows what developers report in the [Plugins forum](https://community.volumio.com/c/plugins/53) and on [GitHub](https://github.com/volumio/volumio-plugin-sdk/issues). A release changes the CLI and the checks the sources repository runs on every pull request. `npx --package=@volumio/plugin-sdk` runs the latest version from npm.

## 0.7.2

2026-12-22

- The armhf sandbox tries six times, instead of three, to get a host that runs 32-bit ARM code. Some of GitHub's ARM hosts cannot, and three tries failed about one armhf build in sixteen.

## 0.7.1

2026-12-22

- `check` warns with `G1.author` when `package.json` has the author `init` writes without `--author`, `The <title> authors`: the store shows it as the author. Pass `--author` to `init`, or put your name in `package.json`.
- `check` warns with `G1.changelog` when a plugin with `volumio-plugin.json` still has the templates' `First release` at a version other than 0.1.0.
- `G2.js.system-name` says what it finds: the plugin reads the player name and registers no `system.name` callback. It stays a warning when Volumio opens the gates, because a plugin that reads the name each time it uses it follows a rename without a callback.
- `volumio-plugin publish` publishes nothing and exits 0 with `Not published:` and the reason when the store already has the version, or a newer one.
- In the sources repository, the CI also publishes a pull request a maintainer merges by hand.

## 0.7.0

2026-12-18

- `volumio-plugin submit` checks the plugin, zips its source and sends it to the plugin store, which opens the pull request on the sources repository. `volumio plugin submit` on a Volumio device still works inside a clone of a fork of the sources repository. Automerge takes only store submissions: a pull request opened by hand waits for a maintainer. `volumio-plugin publish` no longer takes `--owner`. See [Publish your plugin](/plugins/how-to/publish).

## 0.6.0

2026-12-17

- `package.json` carries the fields Volumio reads: `name`, `version`, `description`, `license`, `engines.volumio` and `volumio_info`. `volumio-plugin init` writes them, and `check` rewrites them from `volumio-plugin.json` when they differ. Change them in `volumio-plugin.json`.
- A plugin made with `volumio-plugin init` 0.5.1 or earlier has a line in `AGENTS.md` that tells coding agents never to set these fields. Replace it with the template's line, so an agent does not delete what `check` writes.
- `volumio plugin submit` works on a plugin made with the SDK.
- `G1.package-json` is gone.

## 0.5.1

2026-12-16

- `volumio-plugin init` writes the author into the plugin's `package.json`, and the templates start with a `changelog`. The store shows both. `check` warns with `G1.author` and `G1.changelog` when either is missing.
- In the sources repository, a pull request fails before the build when a plugin folder it changes is not named after the plugin id, or commits `node_modules`. The repository ignores `node_modules`.

## 0.5.0

2026-12-16

- A pull request to the sources repository that passes the CI and the automatic checks merges by itself, and the CI publishes the plugin to the beta channel. See [From pull request to store](/plugins/concepts/pull-request-to-store).
- `volumio-plugin publish` sends the packages the CI built and checked to the store's beta channel. The sources repository's CI runs it; developers do not need it.
- A build with a finding on what runs as root (`G2.shell.download`, `G2.shell.sudoers`, `G2.shell.sudo-stdin`, `G2.shell.package-manager`, `G2.binary.undeclared`, `G2.binary.sha256`) is not merged automatically: a maintainer reviews it.

## 0.4.5

2026-12-16

- `deploy` and `logs` run on Node.js 20: the whole CLI now needs Node.js 20 or later.
- A new function needs no entry in the function registry: write its id in `volumio-plugin.json`. `G1.function` is gone. The build writes the function into `package.json`, for Volumio to run one plugin per function on a device.
- Three new checks on what the user sees, as warnings for now: `G1.browse-icon` (a Browse source has a 512×512 PNG icon, a white logo on a transparent background), `G2.js.system-name` (a plugin that reads the player name follows a rename) and `G1.name-setting` (no setting of its own for the player name). See [Plugin rules](/plugins/reference/rules#plugin-api).
- The `music_service` template gives its Browse source an icon.
- A plugin on the SDK's `registry/dynamic-binaries.json`, whose vendor publishes its build with no version and no checksum, may fetch that build at runtime from the listed host, over https.

## 0.4.4

2026-12-15

- `system.binaries` in the manifest lists every ELF file and `.deb` the package ships outside `node_modules`, with its sha256 for each architecture. With a `url`, the build downloads it. `G2.binary.undeclared` and `G2.binary.sha256` check it in `package`, as warnings for now. `install.sh` may `dpkg -i` a `.deb` the package ships and the list names.
- `deploy` no longer stops with `RangeError: Maximum call stack size exceeded` while the device reboots.
- `package` and `deploy` take `--arch`, to build for a device of another architecture. See [Test on a Volumio device](/plugins/how-to/test-on-a-device#a-device-of-another-architecture).
- `exclude` in the manifest leaves paths out of the package, such as the screenshots of the README.
- `init --template service` writes a plugin whose program runs as a systemd unit. See [Privileged commands](/plugins/how-to/privileged-commands#any-other-command-a-systemd-unit).
- `apt-get -q 2` and `--quiet 2` no longer give a `G2.shell.package-manager` warning.
- The sandbox turns off Volumio's Bluetooth units, which have no adapter there, and a slow start or stop names the systemd jobs it waited behind.

## 0.4.3

2026-12-07

- The sandbox checks that a plugin works: Volumio installs it, it starts, it survives a lost network, it stops, and Volumio uninstalls it. It no longer compares what the plugin changes with `network` and `system`: `G4.apt`, `G4.service`, `G4.write` and `G4.network` are gone, and so are the leftover files of `G4.uninstall`. The review reads those fields. See [Plugin rules](/plugins/reference/rules#behaviour-on-a-device).
- `volumio-plugin sandbox` lists what the install changed (`changed`) and what the uninstall left (`leftAfterUninstall`), for you to read. No finding comes from them.
- `package` leaves out the plugin's ELF files built for another architecture, and lists them in the provenance as `dropped`.
- The fix of `G2.shell.sudoers` points at [Privileged commands](/plugins/how-to/privileged-commands).

## 0.4.2

2026-12-04

- A rule that plugins already in the store break is a warning for every plugin, until Volumio makes it an error. The list of findings each published plugin had is gone. A secret and a manifest that breaks the schema are errors from the start. See [Plugins already in the store](/plugins/reference/rules#plugins-already-in-the-store).
- A plugin without `volumio-plugin.json` gets a `G1.manifest-fields` warning.
- Three new checks: `G2.shell.sudo-stdin` (no password piped into sudo), `G2.js.volumio-require` (no `require` of Volumio's own code, except `v-conf`) and `G2.js.async-method` (a method Volumio calls returns a kew promise). Plugins in the store break them, so they are warnings for now.
- The shell checks run on every shell script the package ships, not only `install.sh` and `uninstall.sh`.
- `check` lists the rules it did not run, and agrees with `package` on the rest.
- `arm64` is no longer an architecture a plugin can declare: no Volumio image runs it.
- G4 compares the content of the files Volumio rewrites at each boot, so a plugin that changes one is caught.
- The sandbox records how long `onStart` took.
- `VOLUMIO_API.md` lists the calls a plugin needs most often, not the only ones allowed.

## 0.4.1

2026-12-04

- GitHub's ARM host cannot always run 32-bit ARM natively. The armhf sandbox then moves to a new job, on a new host, with up to 3 attempts.
- armhf jobs report whether they ran native or in QEMU, and the CPU.
- The sandbox uses the images published from `main`.

## 0.4.0

2026-12-04

- G4 and G5 run in the reusable build workflow. A build that passed before can now fail on the sandbox gates.
- The `sdk-ref` input is removed. The workflow runs the SDK of its own commit, so the tag a plugin repository calls is the SDK that builds it.
- The provenance file gains `gates.sandbox`: `{"volumio": "<version>"}`, or `null` when the architecture has no sandbox. G4 and G5 findings count in `gates.errors` and `gates.warnings`.

## 0.3.10

2026-12-04

- G4 and G5 run in a sandbox: a Volumio release booted in Docker, for the architecture the package is built for. `volumio-plugin sandbox <zip>` installs the package as the web UI's upload does, starts it, stops it and starts it again with the network cut, then uninstalls it. See [Behaviour on a device](/plugins/reference/rules#behaviour-on-a-device).
- G4 and G5 make no exception for plugins already in the store. A plugin with only a `package.json` declares nothing, so what it does outside its own folders fails until it moves to `volumio-plugin.json` and declares it.
- A plugin declares the hardware it needs in `hardware`. The sandbox has none, so for such a plugin a failed start is a warning, and G7 decides on real devices.
- What the plugin added under `/data/INTERNAL`, the user's storage, may stay after an uninstall.
- The `AGENTS.md` that `init` writes lists the rules it left out before, so a coding agent is told them: kew promises, quick `onStart`, a clean `onStop`, no `require` of Volumio's code, a systemd unit for a long-running program.

## 0.3.9

2026-12-02

- `miscellanea` is no longer a plugin type. A plugin that works in the background, with no music to browse, is a `system_controller`.
- The plugin API lists how a plugin reads what is playing: `volumioGetState()` and `addCallback('volumioPushState', callback)`.
- No plugin moves to Deprecated before the new plugin store. There the move is automatic, and the author has 90 days to answer: see [Duplicates](/plugins/concepts/pull-request-to-store#duplicates).

## 0.3.8

2026-12-02

- The provenance file lists every file in the package outside `node_modules` that is not text, with its SHA-256 and, for an ELF file, its architecture. A file is not text when its first 8000 bytes hold a NUL byte, so WebAssembly modules, static libraries and firmware count too.

## 0.3.7

2026-12-02

- The first line of `check` no longer shows `(v1)` or `(v2)`: `✔ my_radio: no errors, no warnings`.
- A function outside the registry: the `fix:` line says to add it to `registry/functions.json` with a pull request to the SDK, and to name it in the plugin's pull request.

## 0.3.6

2026-12-02

Answers to the reports filed in [issues 33 to 46](https://github.com/volumio/volumio-plugin-sdk/issues?q=is%3Aissue+33..46). The checks are stricter where they let through what they exist to stop, and fewer where they refused what is right. A plugin already in the store can now fail a check it passed before.

- The `aampp` permission sets `has_alsa_contribution` in the package. Without it Volumio left the plugin's ALSA snippet out of the chain. `VOLUMIO_API.md` describes AAMPP: snippet names, `rebuildALSAConfiguration` and `sharedVars.registerCallback('alsa.outputdevice', ...)`.
- A plugin published before the checks gets warnings, not errors, for the G1 problems it had: a missing README, a hyphen in its id.
- `uninstall.sh` is checked like `install.sh`. It may go on past what is already gone, remove the packages `system.apt` declares, and remove a sudoers rule an older version wrote.
- Each download is checked on its own. A digest written in the script, or a checksum file the script did not download or had signed, checks it, and so does a signature against a key the plugin ships. A download piped to a shell always fails.
- APT is allow-listed. `install.sh` may run `apt-get update` and install the packages `system.apt` declares. Upgrades, other removals, `dpkg -i`, `apt-mark`, `apt-key`, gem, pip, cargo, go, snap and flatpak fail.
- `set -eu` is the first command of `install.sh`, and `set +e` fails.
- G2 reads every JavaScript file the package ships: tests below the top level, `*.test.js`, `*.spec.js`, `*.min.js`. Taking `exec`, `execSync`, `execFileSync` or `spawnSync` from `child_process` fails, under any name: `util.promisify(exec)` included.
- `check` and `package` look for secrets in the same files, the ones that ship. `generic-api-key`, which guesses from how random a string looks, is a warning.
- A dependency with no `license` field but a licence file, or a License section in its README, is a warning.
- A licence file may be `COPYING`, `LICENSE-MIT`, `UNLICENSE` or a `LICENSES/` folder.
- The rule on `require` names what it means: Volumio's code under `/volumio/app`. `v-conf`, which is GPL-3.0, is the one module a plugin takes from Volumio, by its literal path.

## 0.3.5

2026-12-01

- `volumio-plugin package` builds for an architecture the manifest declares. On an arm64 Mac, a plugin that declares `armhf` and `amd64` is built for `armhf`, not `arm64`.
- The package no longer holds `AGENTS.md`, `CLAUDE.md`, `VOLUMIO_API.md`, `.gitignore`, or the packages built before in an `--out` folder inside the plugin.
- `package` runs outside a git checkout. It dates the zip now and warns that the zip is not reproducible.
- `deploy` prints the lines the device logged about the plugin, and every warning and error, instead of the whole log. When the plugin did not start, it still prints the whole log.
- `check` counts errors and warnings, and says when ShellCheck or gitleaks did not run because they are not installed.
- A device that cannot be reached gets a hint. A `.local` name gets the advice to use the IP address.
- `--help`, `-h` and `help` print the usage.
- In a new plugin, `npm test` runs only the `*.test.js` files, not the fake Volumio in `test/volumio.js`.

## 0.3.4

2026-12-01

- A function outside the [function registry](https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json) is a `G1.function` warning, and `volumio-plugin init` accepts it. One plugin per function is enforced later.

## 0.3.3

2026-12-01

- `volumio-plugin package` writes to a relative `--out` folder, the default `dist-plugin` included. In 0.3.2 it stopped with `zip failed:` and no message.
- `VOLUMIO_API.md` in every new plugin lists `addDSPSignalPathElement`, `removeDSPSignalPathElement` and `registerThirdPartyUI`.

## 0.3.2

2026-11-30

- The SDK is published to npm by its release workflow, with a provenance attestation for each version.
- The manifest is no longer called "v2". Plugin API 1 is the only plugin API.
- The `sign` and `verify` commands are removed.

## 0.3.1

2026-11-24. The first version on npm.

- `G3.native-arch` checks each npm package. A package that ships one `.node` module per architecture passes when one of them matches the target.
- `G1.schema`: `gpio-buttons` and `volumio-stream-watchdog` were published with a hyphen in their id. For these two plugins the error on `id` is a warning.

## 0.3.0

2026-11-24. Published on GitHub only.

- `volumio-plugin init`, with the generic template and the `music_service` template.
- `AGENTS.md` and `VOLUMIO_API.md` in every new plugin, for coding agents.
- `volumio-plugin deploy` and `logs`: install, start and follow a plugin on a device, without SSH.
- `G2.shell.package-manager` allows `apt-get install` of the packages listed in `system.apt`.
- The build workflow builds only the plugins a pull request changes, and writes the findings in the run summary.

## 0.2.0

2026-11-20. Published on GitHub only.

- The build workflow pins its actions by commit and its container by digest.
- `G2.secret` with gitleaks, `G2.audit` and `G2.licence`.
- `install.sh` is checked as the dash script Volumio runs.
