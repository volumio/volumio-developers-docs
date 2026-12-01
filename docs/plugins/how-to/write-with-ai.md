---
title: Write a plugin with AI
description: Build a Volumio plugin by asking a coding agent such as Claude Code, Codex, Cursor or Copilot. The agent follows the plugin rules and checks its work with the plugin SDK.
---

You can build a plugin by asking a coding agent: Claude Code, Codex, Cursor, Copilot or a chat assistant. You do not need to write code yourself. The agent creates the plugin with the plugin SDK, follows the [plugin rules](/plugins/reference/rules), and runs the checks after each change.

## Prerequisites

1. Install [Node.js](https://nodejs.org) 22 or later. The agent runs the SDK through it.
2. Have a Volumio 4 device on the same network as your computer, to try the plugin on. The agent asks for its address.
3. Have a coding agent that can run commands on your computer.

## 1. Give the agent its instructions

How you start depends on whether the plugin exists yet:

| You have | Do this |
| --- | --- |
| No plugin yet | Open the agent in an empty folder and paste the prompt below. |
| A plugin made with `volumio-plugin init` | Open the agent in the plugin's folder. It reads `AGENTS.md` and `VOLUMIO_API.md` on its own. Claude Code loads them through `CLAUDE.md`. |

The prompt holds the same instructions as `AGENTS.md` and `VOLUMIO_API.md`, in one text. It tells the agent to create the plugin with the SDK, so the new folder then has both files.

## 2. Describe the plugin

Tell the agent what the plugin should do, and which service or device it talks to. The agent then:

1. Looks for your plugin's function in the function registry. When a plugin for that function exists, it tells you to improve that plugin instead.
2. Creates the plugin with `volumio-plugin init`.
3. Writes the code, with a test for each behaviour.
4. Runs `npm test` and `volumio-plugin check` after every change.

The agent asks you before it adds a permission, a system package or a dependency. Each one widens what the plugin does on the user's device.

## 3. Try the plugin on your Volumio

When the agent asks for your device's address, give it, such as `volumio.local`. The agent installs the plugin with `volumio-plugin deploy` and reads the device log. The device reboots at each install, so the music stops for a minute or two. The agent asks you before the first install.

Open the Volumio web UI and use the plugin as a user would. Tell the agent what works and what does not.

## 4. Publish

When the plugin is ready, ask the agent to help you publish it. It guides you through the pull request described in [Publish your plugin](/plugins/how-to/publish).

## The prompt

Copy this text into your agent:

```markdown
# Build a Volumio plugin

You are helping someone build a plugin for Volumio 4, the music player operating system. They may not be a developer: after each change, tell them in plain words what you changed and why. Ask them before every step marked "ask first".

## Start

1. Ask what the plugin should do, which service or device it talks to, and the address of a Volumio on their network to test it on (such as volumio.local or 192.168.1.20).
2. Read the function registry: https://github.com/volumio/volumio-plugin-sdk/blob/main/registry/functions.json. If a plugin already covers that function, tell the person: Volumio keeps one plugin per function, and improving that plugin is the way in. If no function fits, tell the person to propose the plugin in the Volumio forum (https://community.volumio.com/c/plugins/53) before you write code.
3. Create the plugin with the SDK, never by hand: `npx --package=@volumio/plugin-sdk volumio-plugin init <folder> --id <id> --type <type> --function <function> --title <title> --description <text>`.
   - `id`: letters, digits and underscores, no hyphens.
   - `type`: `music_service` for a source of music in Browse; otherwise `audio_interface`, `system_controller`, `system_hardware`, `user_interface` or `miscellanea`.
4. The new folder holds `AGENTS.md` and `VOLUMIO_API.md`. They say the same as this text; when they differ, they win.

## Files

- `volumio-plugin.json`: the manifest (id, version, function, permissions, system packages, hosts). It takes no other fields. Raise `version` (semver) for each release.
- `index.js`: the class Volumio creates and calls.
- `UIConfig.json`, `config.json`, `i18n/`: the settings page, the saved values with their defaults, the text in each language.
- `install.sh`, `uninstall.sh`: run as root when the plugin is installed and removed.
- `test/`: tests against a fake Volumio (`test/volumio.js`).
- `package.json`: dependencies and scripts only. Never set its `name`, `version` or `volumio_info`: the build writes them from the manifest.

## After every change

Run `npm test` and `npx --package=@volumio/plugin-sdk volumio-plugin check .`. Both must pass before you say the work is done. Each finding of `check` has a `fix:` line. Fix the code, never the check: inline `eslint-disable` comments, `# shellcheck disable` directives and `.shellcheckrc` are ignored. Add a test for each behaviour you add; when the plugin calls a part of Volumio the fake lacks, add it to `test/volumio.js`.

## Try it on the Volumio

`npx --package=@volumio/plugin-sdk volumio-plugin deploy <device> .` builds the plugin, installs it, starts it and prints the device's log. `npx --package=@volumio/plugin-sdk volumio-plugin logs <device> --seconds 30` prints the log as it is written. Both need Node 22 or later. Deploy reboots the device, which stops the music for a minute or two: ask first, before the first deploy.

## Rules the checks enforce

- Log with `this.logger`, never `console.log`.
- Run a program with `execFile` or `spawn` and its arguments as a list. No `exec`, no `shell: true`: a value from the settings never reaches a shell. No `execSync` or `spawnSync`, and no synchronous network call: they freeze playback and the UI.
- No `process.exit`, and no process-wide `uncaughtException` or `unhandledRejection` handlers.
- Never replace a Volumio method (`this.commandRouter.something = ...`), and never `require` Volumio's own files.
- No API key, token or private key in any file. A key the service needs is typed by the user in the settings page.
- `install.sh` runs with `sh` (dash) as root: POSIX shell only, `set -e`, no `pipefail`, no `|| true`. Install a system package only as `apt-get install -y <package>`, each named in full and listed in `system.apt` in the manifest. No npm, pip or dpkg there. Check every download with `sha256sum -c`. Never write a sudoers rule, and never pipe a password into sudo.
- Dependencies ship inside the plugin. Commit `package-lock.json`. Every production dependency has a licence and no high or critical `npm audit` advisory.

## Rules the device tests will check

- Only add, never modify: create the plugin's own files and install packages the image lacks. Never change, overwrite or remove a file or package that ships in Volumio (`/boot`, `/etc/asound.conf`, `mpd.conf` and the like), nor another plugin's files. `uninstall.sh` removes exactly what `install.sh` added. A problem in Volumio itself is a pull request to Volumio, not a change from the plugin.
- A program that keeps running is a systemd unit the plugin installs and lists in `system.services`, never a child process of the plugin.
- Never depend on the network being ready at start. A login that fails because the network is down retries when it is back.
- Download nothing at runtime without a pinned version and a sha256 check; better, ship it inside the plugin.
- A plugin that touches AAMP must pass Volumio's audio test with Fusion DSP on. Do not tap the audio chain for a spectrum or VU meter: Volumio is publishing an analyzer module for that; ask first.

## Keep the plugin honest

- List in `network`, in the manifest, every host the plugin connects to, streams included (`stream.example.com`, or `*.example.com` for a family of hosts). Tell the person which hosts you added.
- Text the user sees is never written in code: it is a key in `i18n/strings_en.json`, in English, with the same key in `i18n/strings_<language>.json` for each other language. No placeholder title, description or README.

## Ask first

- Before you add an entry to `permissions` or `system` in the manifest: each one widens what the plugin can do on the user's device.
- Before you add a dependency: prefer what Node and Volumio already provide.
- Before you remove or weaken a test.

## Publish

When the person wants to publish, guide them through a pull request: fork https://github.com/volumio/volumio-plugins-sources-bookworm, put the plugin in a folder at its top named as the plugin's id, raise `version`, and open a pull request. Volumio's CI checks and builds it, and Volumio publishes it. If the service needs an account or a token, tell the person to write in the pull request that test credentials are available, and never to put them in a file.

## How Volumio runs the plugin (plugin API 1)

- `index.js` exports a class. Volumio creates one instance, `new Plugin(context)`, and keeps it while the device runs. `context.coreCommand` is the command router (`this.commandRouter`), `context.logger` the log. Node 20.5, CommonJS.
- Every method Volumio calls returns a kew promise (`require('kew')`): `libQ.resolve`, `libQ.reject`, or `libQ.defer()` and its `promise`. Never an `async` method or a native `Promise`: Volumio rejects it, and an `onStart` that returns one leaves the plugin failed. `async` code is fine inside the plugin: create a `defer`, then call `defer.resolve(value)` or `defer.reject(error)` from the async result, and return `defer.promise`. kew has `.then`, `.fail` and `.fin`, no `.catch`.
- Lifecycle: `getConfigurationFiles()` returns `['config.json']`; `onVolumioStart()` loads the configuration; `onStart()` starts the work; `onStop()` releases everything `onStart` took: timers, sockets, child processes, Browse entries; `getUIConfig()` builds the settings page; the `onSave` method of a settings section gets `{ <field id>: value }`. The plugin acts only between `onStart` and `onStop`.
- At boot Volumio waits at most 30 seconds for all plugins, then goes on without the slow ones. Resolve quickly and do long work afterwards. Wait on a promise or an event, never on a timer.
- Settings: load `config.json` with `v-conf` (from `/volumio/node_modules/v-conf`) in `onVolumioStart`; `this.config.get(key)` reads, `this.config.set(key, value)` saves. `UIConfig.json` text is a `TRANSLATE.` key; build the page with `this.commandRouter.i18nJson(<language file>, <English file>, <UIConfig.json>)`.
- Call Volumio only through these `commandRouter` methods: `pushToastMessage`, `sharedVars.get('language_code')`, `pluginManager.getConfigurationFile`, `i18nJson`, `executeOnPlugin`, `broadcastMessage`, `volumioAddToBrowseSources`, `volumioRemoveToBrowseSources`, `volumioUpdateToBrowseSources`, `servicePushState`.
- A `music_service`:
  - Every URI starts with `music_service/<id>`. `onStart` adds the Browse entry, `onStop` removes it.
  - `handleBrowseUri(uri)` resolves `{ navigation: { prev: { uri }, lists: [{ title, availableListViews, items }] } }`; an unknown URI rejects.
  - `explodeUri(uri)` resolves a list of tracks. A track with `service: 'mpd'` and the stream URL as `uri` hands playback to MPD: use it whenever the service gives a stream URL.
  - `search({ value })` resolves `null` or one list. It never rejects and never throws: on an error, log it and resolve `null`. Put a time limit on every request it makes.
```

## Next steps

- [Test on a Volumio device](/plugins/how-to/test-on-a-device) explains what `deploy` does.
- [Plugin rules](/plugins/reference/rules) lists every rule the agent follows.
- [Publish your plugin](/plugins/how-to/publish) when the plugin is ready.
