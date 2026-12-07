#!/usr/bin/env node
// Rewrites the list of commands `volumio` runs as root without a password in
// docs/plugins/how-to/privileged-commands.md, from the sudoers file the OS build writes.
// Usage: node scripts/sudo-commands.mjs <volumio-os checkout> <commit>
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const PAGE = new URL('../docs/plugins/how-to/privileged-commands.md', import.meta.url);
const SOURCE = 'scripts/rootfs/volumioconfig.sh';
const START = '<!-- sudo-commands:start -->';
const END = '<!-- sudo-commands:end -->';

const [checkout, commit] = process.argv.slice(2);
if (!checkout || !commit) {
  console.error('Usage: node scripts/sudo-commands.mjs <volumio-os checkout> <commit>');
  process.exit(2);
}

const config = execFileSync('git', ['-C', checkout, 'show', `${commit}:${SOURCE}`], { encoding: 'utf8' });
const commands = config.split('\n')
  .map((line) => /^volumio ALL=\(ALL\) NOPASSWD: (.+)$/.exec(line.trim())?.[1])
  .filter(Boolean)
  .flatMap((list) => list.split(',').map((command) => command.trim()))
  .sort();
if (!commands.length) throw new Error(`No NOPASSWD rule for volumio in ${SOURCE} at ${commit}`);

const short = execFileSync('git', ['-C', checkout, 'rev-parse', '--short', commit], { encoding: 'utf8' }).trim();
const block = [
  START,
  commands.map((command) => `\`${command}\``).join(', '),
  '',
  `From \`${SOURCE}\` in [volumio-os](https://github.com/volumio/volumio-os/blob/${short}/${SOURCE}) at \`${short}\`.`,
  END,
].join('\n');

const page = readFileSync(PAGE, 'utf8');
const at = page.indexOf(START);
const end = page.indexOf(END);
if (at < 0 || end < at) throw new Error(`${PAGE.pathname} has no ${START} … ${END} block`);
writeFileSync(PAGE, page.slice(0, at) + block + page.slice(end + END.length));
console.log(`${commands.length} commands from volumio-os ${short}`);
