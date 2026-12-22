---
title: Troubleshooting
toc_max_heading_level: 2
description: Fix the common failures of Volumio plugins, by symptom. Each entry gives the exact message from volumio-plugin check, deploy or the device log, its cause and its fix.
---

Fix the common failures of a plugin, by symptom. Each entry starts with the exact message you see, from `volumio-plugin check`, the CI, `deploy` or the device log. Find your message with your browser's search.

A `check` finding has this shape: the severity, the rule id, the file and line, the message, and a `fix:` line.

```txt
  error   G2.js.console-log  index.js:82  console.log bypasses the Volumio logger
        fix: Log through this.logger
```

## Code

### console.log bypasses the Volumio logger

Rule `G2.js.console-log`. The plugin writes with `console.log`, which skips Volumio's log.

Replace each `console.log` with `this.logger.info`, `warn`, `error` or `debug`. See [Log from a plugin](/plugins/how-to/logging).

### exec runs the command through a shell

Rule `G2.js.shell`. The plugin runs a command with `exec`, or with `shell: true`. A value from the settings can then run as shell code.

Pass the program and its arguments as a list to `execFile` or `spawn`:

```js
const { execFile } = require('child_process');
execFile('/usr/bin/amixer', ['sset', 'Master', `${volume}%`], (error) => {
  if (error) this.logger.error(`my_plugin: amixer failed: ${error.message}`);
});
```

### execSync blocks the backend while the command runs

Rule `G2.js.sync-exec`. The plugin calls `execSync`, `execFileSync` or `spawnSync`. Volumio's backend stops until the command ends, so playback and the web UI freeze.

Use `execFile` or `spawn` and act on the result in their callback.

### process.exit stops the whole backend

Rule `G2.js.process-exit`. A plugin runs inside Volumio's backend, so `process.exit` stops the whole player.

Throw an error, or reject the promise the method returns. Volumio then reports the failure.

### process.on('uncaughtException') changes how the whole backend fails

Rule `G2.js.global-handler`. The plugin adds a process-wide handler for `uncaughtException` or `unhandledRejection`. It changes error handling for every plugin.

Handle each error where it happens: in a callback, in `.fail` of a kew promise, or in `try` and `catch`.

### replacing commandRouter.pushState changes Volumio for every plugin

Rule `G2.js.command-router-override`. The plugin assigns a new function to a command router method.

Remove the assignment. If the plugin needs something the command router does not offer, ask in the [Plugins forum](https://community.volumio.com/c/plugins/53).

### an AWS access key in the package

Rule `G2.secret`. A file of the plugin holds a private key or a service token. The message names the kind of secret.

Remove the secret and revoke it: once pushed, it is public. Let the user type the key in the plugin's settings page, or read it from the device at runtime.

### generic-api-key (gitleaks): a string that looks like a secret

Rule `G2.secret.generic-api-key`, a warning. gitleaks found a string that looks random next to a word such as `key`. It can be wrong: the sample key of RFC 6455 matches. If it is a secret, remove it and revoke it as above. If it is not, leave it: the warning does not block.

Only the files the package ships are searched: a top-level `test` folder is not.

### the plugin reads the player name and registers no system.name callback

Rule `G2.js.system-name`, a warning. The plugin reads the player name, with `sharedVars.get('system.name')` or `playerName`, and registers no callback for it. A plugin that reads the name each time it uses it needs nothing. A plugin that keeps the name, in a daemon's arguments, a config file or a variable, keeps the old name when the user renames the device in System settings.

In that case, follow the name and pass each new name on. Restart the daemon if it reads the name only at start:

```js
this.commandRouter.sharedVars.registerCallback('system.name', (name) => this.restartDaemon(name));
```

## install.sh and uninstall.sh

### install.sh does not stop on the first error

Rule `G2.shell.set-e`. The first command of `install.sh` is not `set -e`. Volumio runs the script with `sh`, so a `-e` on the shebang line does not count, and a `set -e` after other commands, or inside a function, leaves them unchecked.

Make `set -eu` the first command after the shebang line.

### set +e lets install.sh go on after an error

Rule `G2.shell.set-e`. `set +e` turns off what `set -e` turned on, and the rest of `install.sh` goes on after a failed command.

Remove it. Run a command that may fail as the condition of an `if`.

### pipefail stops install.sh: Volumio runs it with sh (dash), which has no pipefail

Rule `G2.shell.pipefail`. Volumio runs `install.sh` with dash, and dash stops at `set -o pipefail`.

Remove `pipefail` and use `set -eu`.

### install.sh installs libfoo, not declared in system.apt

Rule `G2.shell.package-manager`. `install.sh` installs a Debian package that `volumio-plugin.json` does not list.

Add the package to `system.apt`:

```json title="volumio-plugin.json"
"system": { "apt": ["libfoo"] }
```

### install.sh runs a package manager

Rule `G2.shell.package-manager`. `install.sh` runs npm, yarn, pnpm, pip, gem, cargo, go, snap or flatpak.

List npm packages in `package.json`: the build puts them in the package. Install Debian packages with `apt-get install -y <package>`, listed in `system.apt`.

### install.sh runs apt-get dist-upgrade

Rule `G2.shell.package-manager`. `install.sh` uses the system's package tools for something other than `apt-get update` and installing the packages `system.apt` declares: an upgrade, a removal, `dpkg -i`, `apt-mark` or `apt-key`. These change what ships in Volumio, on every device that installs the plugin.

Remove the command. `uninstall.sh` may `apt-get remove` or `purge` the packages `system.apt` declares. `dpkg -i` of a `.deb` the plugin ships and `system.binaries` lists is allowed.

### a download with no checksum check

Rule `G2.shell.download`. The script downloads a file with `wget` or `curl` and no later `sha256sum -c` checks that file. Each download is checked on its own. The digest is written in the script, or in a checksum file shipped in the plugin: a digest downloaded from beside the file proves only that the transfer worked.

Check the file with `sha256sum -c` before you use it, or check its signature (`openssl ... -verify`, `gpgv`, `minisign -V`, `signify -V`, `cosign verify-blob`) against a key the plugin ships:

```sh
wget -O /tmp/tool.tar.gz https://example.com/tool-1.2.0.tar.gz
echo "<sha256>  /tmp/tool.tar.gz" | sha256sum -c
```

### a download run by a shell: nothing checks it before it runs

Rule `G2.shell.download`. A download is piped to `sh` or `bash`, or run with `sh -c "$(curl ...)"`. Nothing can check it before it runs as root.

Save the script to a file, check it as above, then run it.

### || true hides a failure

Rule `G2.shell.or-true`. A command ends with `|| true`, so `install.sh` goes on after it fails.

Let the command fail. When a failure is expected, test for it with `if`.

### install.sh writes sudoers rules

Rule `G2.shell.sudoers`. `install.sh` writes under `/etc/sudoers`.

Move the command to one of the ways in [Privileged commands](/plugins/how-to/privileged-commands): `install.sh`, a command `volumio` may already run, or a systemd unit.

Until the plugin moves, a sudoers file it already ships works only under one name. sudo reads the files in `/etc/sudoers.d` in sorted order, and the last rule that matches wins. Volumio's own file, `volumio-user`, holds `volumio ALL=(ALL) ALL`, which matches every command and asks for the password. A rule in a file that sorts before `volumio-user` loses to it, with no error at install. sudo also skips a file whose name contains a dot.

So the file is `volumio-user-<plugin id>`, with no dot, mode 0440, checked with `visudo -c -f` before it is left in place, and removed by `uninstall.sh`. This is the way out for a plugin that already has the file, not a second way in: a new sudoers rule is still a `G2.shell.sudoers` error.

## Manifest and files

### id must match pattern

```txt
id must match pattern "^[A-Za-z0-9][A-Za-z0-9_]{1,63}$"
```

Rule `G1.schema`. The plugin's `id` has a hyphen or another character the build cannot use.

Use 2 to 64 letters, digits and underscores, such as `my_plugin`.

### the Browse source has no icon, or its icon is not a 512×512 white PNG

Rule `G1.browse-icon`. The Browse source has no `albumart`, or the file it names is missing, is not a PNG, is not 512×512, has no transparent background or is not white.

Make the icon a 512×512 PNG of the logo in white on a transparent background, in the plugin folder, and name it in the source:

```js
{ name, uri, plugin_type: 'music_service', plugin_name: 'my_plugin', albumart: '/albumart?sourceicon=music_service/my_plugin/icon.png' }
```

### UIConfig.json has a setting for the player name: device_name

Rule `G1.name-setting`. The settings page asks for the name the device shows to other apps. That name is the one set in System settings, and the plugin follows it.

Remove the setting, and read the name with `sharedVars.get('system.name')`.

### package.json has no author, the plugin has no changelog

Rules `G1.author` and `G1.changelog`, warnings. The store shows the author from `package.json` and the changelog of each version. Without them, the plugin's store page has none. The same warnings show when the text is the one `init` writes: the author `The <title> authors`, or the changelog `First release` at a version other than 0.1.0.

Put your name in `"author"` in `package.json`, and write what changed in this version in `"changelog"` in `volumio-plugin.json` (`volumio_info.changelog` in a plugin with only `package.json`). Change the changelog with each version.

### engines.volumio "four" is not a semver range

Rule `G1.engines`. `engines.volumio` is not a version range.

Use a range such as `>=4.0.0 <5.0.0`.

### README is missing, LICENSE is missing

Rules `G1.file.readme` and `G1.file.license`. The plugin folder has no README, or no licence file. A licence file is `LICENSE` (or `LICENCE`), `LICENSE-MIT` and the like, `COPYING`, `UNLICENSE`, or a `LICENSES/` folder.

Add a `README.md` that says what the plugin does and how to set it up. Add a `LICENSE` that matches the `license` field.

## Build

### name the folder my_plugin, the plugin id

The CI of the pull request stops before the build: the plugin folder is not named after the plugin id, `id` in `volumio-plugin.json`. If the folder is new in your pull request, rename it to the id. If it is already in the sources repository under another name, a maintainer renames it in a pull request of its own: wait for that, then submit again.

### a binary that system.binaries does not list

Rule `G2.binary.undeclared`, a warning for now. Only `package` runs it, on the built package. The package ships an ELF file or a `.deb` outside `node_modules` that `system.binaries` in `volumio-plugin.json` does not list.

List it, with its sha256 for each architecture. When the file is not in the plugin folder, add the `url` the build downloads it from:

```json title="volumio-plugin.json"
"system": {
  "binaries": [
    {
      "path": "bin/mydaemon",
      "sha256": { "armhf": "<sha256>", "amd64": "<sha256>" },
      "url": { "armhf": "https://example.com/mydaemon-armhf", "amd64": "https://example.com/mydaemon-amd64" }
    }
  ]
}
```

### a binary whose sha256 is not the one system.binaries gives

Rule `G2.binary.sha256`, a warning for now. Only `package` runs it. A file that `system.binaries` lists is missing from the package for that architecture, its download failed, `system.binaries` gives no sha256 for that architecture, or the file's sha256 is another one.

Check where the file comes from. Then commit it at its `path`, fix its `url`, or update its sha256 in `system.binaries`.

### no package-lock.json: the dependencies are not reproducible

Rule `G3.lockfile`. The plugin has no `package-lock.json`, so each build can install different versions.

Run `npm install` in the plugin folder and commit `package-lock.json`.

### native module built for amd64, not armhf

Rule `G3.native-arch`. A dependency ships a compiled `.node` module for another processor.

Let the CI build the plugin: it builds inside a container for each architecture. To test on a device, build the same way with `scripts/build.sh`. See [Test on a Volumio device](/plugins/how-to/test-on-a-device#plugins-with-native-modules).

### A dependency with a `high` or `critical` advisory

Rule `G2.audit`. `npm audit` finds a high or critical advisory in a production dependency. The message names the package, the affected versions and the advisory.

Run `npm audit fix`, or update the package. When no fixed version exists, replace the package.

### A dependency with no licence

Rule `G2.licence.missing`. A production dependency has no licence, so it cannot be redistributed.

Replace the dependency. A package with no `license` field that keeps its licence in a `LICENSE` or `COPYING` file, or in a License section of its README, gives a warning instead: check that the licence allows redistribution. GPL-family and unknown licences give the warnings `G2.licence.copyleft` and `G2.licence.unknown`, which do not block.

## Submit

### volumio-plugin submit needs a volumio-plugin.json

The plugin has only `package.json`. Write a `volumio-plugin.json` with the [manifest fields](/plugins/reference/plugin-files#manifest-fields), or submit from a device with `volumio plugin submit`, without a pull request or CI.

### Fix the findings first

`volumio-plugin submit` runs `check` before it sends anything. A blocking finding stops it. Fix the findings it lists and run `submit` again.

### MyVolumio sign-in failed: check the email and password

The email or the password of your MyVolumio account is wrong. Run `submit` again and type them again, or correct `VOLUMIO_STORE_EMAIL` and `VOLUMIO_STORE_PASSWORD`.

### This MyVolumio account is disabled

MyVolumio disabled the account, so it cannot sign in. Ask Volumio to enable it, or submit with another account.

### Too many sign-in attempts; try again later

The store limits sign-ins for each account and each network address. Wait 15 minutes and run `submit` again.

### The email or password is not valid

The email is not an email address, or the password is empty. Type them again, or correct `VOLUMIO_STORE_EMAIL` and `VOLUMIO_STORE_PASSWORD`.

### MyVolumio did not answer

The store could not reach MyVolumio. Wait a few minutes and run `submit` again.

### `package.json has an email address in <field>; remove it and submit again.`

An email address is in a field the store does not clean. `author`, `contributors` and `maintainers` keep their names only, and `bugs.email` is removed. Remove the address from the field the message names, and submit again. `repository`, `engines` and dependency specs are not checked.

### `<id> <version> is already in the store`

The store holds this version. Raise `version` in `volumio-plugin.json` and submit again.

### `<id> waits for the first submission of another account.`

The plugin was in the sources repository before submissions. The first account that submits it claims it, and its first pull request waits for a maintainer. Other accounts wait until the maintainer merges it and the CI publishes it.

### The first submission of a plugin already in the repository waits for a maintainer.

The pull request of your submission is open, and a maintainer merges it. Your account becomes the owner once the CI publishes it. Wait for the maintainer.

### `<id> is in the store but not in this repository; a maintainer merges its first submission.`

The store holds the plugin, but the sources repository has no folder for it. A maintainer merges the first submission by hand. Wait for the maintainer.

### Plugins come in through volumio plugin submit or volumio-plugin submit; a maintainer can still merge this by hand.

A pull request was opened by hand on the sources repository. It is not merged automatically. Submit the plugin with `volumio-plugin submit`, or with `volumio plugin submit` on a Volumio device, and close the pull request.

## Deploy

### Cannot connect to volumio.local

Your computer cannot reach the device at that address.

Check that the device is on and on the same network. Try its IP address instead of `volumio.local`: you find it in the Volumio web UI, under **Settings** › **Network**.

### Cannot connect to 192.168.1.20 (no answer within 10s)

The device accepted the connection but its backend did not answer. It may still be booting.

Wait a minute and run the command again.

### The device could not install my_plugin

The device downloaded the package but its install failed. The lines after the message come from the device: most often `install.sh` failed.

Read those lines and fix `install.sh`. If the device could not download the package, allow Node.js to accept incoming connections in your computer's firewall.

### my_plugin did not start on 192.168.1.20: the log above says why

The plugin installed but `onStart` failed or did not resolve within 30 seconds.

Read the device log printed above the message. The next two entries cover the most common causes.

## Device log

### does not return adequate promise

A method Volumio calls is `async` or returns a native `Promise`. Volumio accepts only kew promises. When `onStart` fails this check, the plugin stays failed.

Make the method a plain function that returns a kew promise. See [How a plugin runs](/plugins/concepts/how-a-plugin-runs#kew-promises).

### The plugin starts at boot only sometimes

At boot Volumio waits at most 30 seconds for all plugins' `onStart`, then goes on without the slow ones. A plugin that waits for the network or a login in `onStart` misses that time.

Resolve `onStart` at once and do the slow work afterwards. Retry a login when the network comes back.

### Failed to open ALSA device "volumio": Device or resource busy, right after deploy

Volumio plays its startup sound for about 5 seconds after every plugin has started, so after `deploy` too. A track started in those seconds cannot open the audio output, and the player goes back to stop.

Press Play again once the startup sound has ended.

## Still stuck?

Ask in the [Plugins forum](https://community.volumio.com/c/plugins/53). Include:

- The plugin's repository or pull request.
- The full output of `volumio-plugin check .` or `deploy`.
- The device log while the problem happens: `npx --package=@volumio/plugin-sdk volumio-plugin logs <device> --seconds 60`.
- The Volumio version, from **Settings** › **System**.
