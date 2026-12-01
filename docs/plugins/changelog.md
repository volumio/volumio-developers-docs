---
title: Changelog
description: Releases of the Volumio plugin SDK, @volumio/plugin-sdk, and changes to the checks every plugin pull request runs.
---

Releases of the [Volumio plugin SDK](https://github.com/volumio/volumio-plugin-sdk), newest first. The SDK is in beta: each release follows what developers report in the [Plugins forum](https://community.volumio.com/c/plugins/53) and on [GitHub](https://github.com/volumio/volumio-plugin-sdk/issues). A release changes the CLI and the checks the sources repository runs on every pull request. `npx --package=@volumio/plugin-sdk` runs the latest version from npm.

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
