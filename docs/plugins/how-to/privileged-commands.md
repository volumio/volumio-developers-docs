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

Ship a systemd unit, declare it in `system.services` of the manifest, and start it with `sudo -n systemctl start <unit>`. The unit is part of the package, so the review sees it.

For a program that runs while the plugin is on, `volumio-plugin init <folder> --template service` writes a plugin that does this: a unit that runs as `volumio`, `install.sh` and `uninstall.sh` that install and remove it, and a setting the program reads.

- A one-off command: a `Type=oneshot` unit.
- A command with an argument: a template unit, `name@.service`, started as `sudo -n systemctl start name@<argument>.service`. Escape the argument with `systemd-escape`; the unit reads it back, unescaped, as `%I`.

```ini title="my_plugin-apply@.service"
[Unit]
Description=Apply a my_plugin setting

[Service]
Type=oneshot
ExecStart=/bin/sh /data/plugins/system_controller/my_plugin/bin/apply.sh %I
```

Start a script with `/bin/sh`, as above. The plugin manager unpacks the package without execute bits, so a script named alone in `ExecStart` fails with `status=203/EXEC`.

The unit runs as root with an argument your code passes. Pass only values your code has checked against a fixed list or a strict pattern. The script checks them again before it uses them.

### Install and remove the unit

`system.services` declares the unit. It does not install it. `install.sh` copies the unit into systemd's folder, and `uninstall.sh` removes it:

```sh title="install.sh"
cp /data/plugins/system_controller/my_plugin/my_plugin-apply@.service /etc/systemd/system/
systemctl daemon-reload
```

```sh title="uninstall.sh"
rm -f /etc/systemd/system/my_plugin-apply@.service
systemctl daemon-reload
```

### When the unit fails

`systemctl start` then exits 1 with a general line: "Job for ... failed because the control process exited with error code". The script's own message is in the journal. Read it with `journalctl`, which `volumio` may run:

```sh
sudo -n journalctl -u 'my_plugin-apply@<argument>.service' -o cat -n 20 --no-pager
```

### A helper with several commands

A root helper that takes a verb and several arguments, reads input, and reports errors maps onto units like this:

- One template unit for each verb: `my_plugin-backlight@.service`, `my_plugin-xorg-conf@.service`.
- Several arguments: join them with a character none of the checked values can contain, such as `:`, escape the result with `systemd-escape`, and split it in the script.
- Input, such as the text of a file to write: your code writes it to a file in the plugin's folder, and the unit's argument names that file. The script checks the content as it checks an argument.
- The error to show the user: the script writes it to stderr, and your code reads it from the journal as above.
