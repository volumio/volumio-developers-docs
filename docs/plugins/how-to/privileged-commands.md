---
title: Privileged commands
description: How a Volumio plugin runs a command as root - in install.sh, with a command the volumio user may already run with sudo, or through a systemd unit it ships.
---

Your plugin's code runs as the `volumio` user. When it needs root, use one of the three ways below, in this order.

A plugin never writes a sudoers rule (`G2.shell.sudoers`). A file in `/etc/sudoers.d` changes what every process of `volumio` may run, and its effect depends on a file-name order that nobody reviews. The manifest's `permissions` hold no system privileges, and none are planned.

## At install: install.sh

The plugin manager runs `install.sh` and `uninstall.sh` as root. A system change at install time needs no `sudo` inside the script.

## At run time: a command volumio may already run

`volumio` runs these commands as root without a password:

<!-- Regenerate when a Volumio release changes the file: node scripts/sudo-commands.mjs <volumio-os checkout> <commit> -->
<!-- sudo-commands:start -->
`/bin/chmod`, `/bin/dd`, `/bin/hostname`, `/bin/ip`, `/bin/journalctl`, `/bin/kill`, `/bin/ln`, `/bin/mount`, `/bin/mv`, `/bin/rm`, `/bin/sh /volumio/app/plugins/system_controller/volumio_command_line_client/commands/kernelsource.sh`, `/bin/sh /volumio/app/plugins/system_controller/volumio_command_line_client/commands/pull.sh`, `/bin/systemctl`, `/bin/tar`, `/bin/umount`, `/opt/vc/bin/tvservice`, `/opt/vc/bin/vcgencmd`, `/sbin/dhclient`, `/sbin/dhcpcd`, `/sbin/ethtool`, `/sbin/halt`, `/sbin/ifconfig`, `/sbin/iw`, `/sbin/iwconfig`, `/sbin/iwgetid`, `/sbin/iwlist`, `/sbin/modprobe`, `/sbin/poweroff`, `/sbin/reboot`, `/sbin/shutdown`, `/usr/bin/alsactl`, `/usr/bin/apt-get`, `/usr/bin/dcfldd`, `/usr/bin/dtoverlay`, `/usr/bin/gpio`, `/usr/bin/killall`, `/usr/bin/renice`, `/usr/bin/smbtree`, `/usr/bin/tee`, `/usr/bin/timedatectl`, `/usr/bin/unlink`, `/usr/bin/xinput`, `/usr/bin/xset`, `/usr/local/bin/PiInstaller.sh`, `/usr/local/bin/x86Installer.sh`, `/usr/sbin/alsactl`, `/usr/sbin/i2cdetect`, `/usr/sbin/i2cset`, `/usr/sbin/service`, `/usr/sbin/update-rc.d`

From `scripts/rootfs/volumioconfig.sh` in [volumio-os](https://github.com/volumio/volumio-os/blob/691d2524/scripts/rootfs/volumioconfig.sh) at `691d2524`.
<!-- sudo-commands:end -->

Call them with `sudo -n`, for example `sudo -n systemctl restart my_plugin.service`: `-n` makes sudo fail at once instead of waiting for a password. Any other command asks for a password, which a plugin does not have. Never pipe one in (G8).

## Any other command: a systemd unit

Ship a systemd unit, declare it in `system.services` of the manifest, and start it with `sudo systemctl start <unit>`. The unit is part of the package, so the review sees it and G4 checks it.

- A one-off command: a `Type=oneshot` unit.
- A command with an argument: a template unit, `name@.service`, started as `sudo -n systemctl start name@<argument>.service`. The unit reads the argument as `%i`.

```ini title="my_plugin-apply@.service"
[Unit]
Description=Apply a my_plugin setting

[Service]
Type=oneshot
ExecStart=/data/plugins/system_controller/my_plugin/bin/apply.sh %i
```

The unit runs as root with an argument your code passes. Pass only values your code has checked against a fixed list or a strict pattern, and escape them with `systemd-escape`.
