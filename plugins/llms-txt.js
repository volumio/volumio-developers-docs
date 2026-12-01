// Writes /llms.txt, an index of every page for AI tools (llmstxt.org), and each page's Markdown source next to it,
// so /plugins/reference/cli.md is the plain text of /plugins/reference/cli. The AI prompt goes to /plugins/prompt.md.
const fs = require('fs');
const path = require('path');

const SECTIONS = {plugins: 'Plugins', api: 'API', 'devices-porting': 'Device porting', Architecture: 'Architecture'};

module.exports = function llmsTxt(context) {
  let docs = [];
  return {
    name: 'llms-txt',
    async allContentLoaded({allContent}) {
      const versions = allContent['docusaurus-plugin-content-docs']?.default?.loadedVersions ?? [];
      docs = versions.flatMap((version) => version.docs);
    },
    async postBuild({outDir}) {
      const {siteConfig, siteDir} = context;
      const groups = new Map();
      for (const doc of [...docs].sort((a, b) => a.permalink.localeCompare(b.permalink))) {
        const md = `${doc.permalink.replace(/\/$/, '') || '/index'}.md`;
        fs.mkdirSync(path.dirname(path.join(outDir, md)), {recursive: true});
        fs.copyFileSync(path.join(siteDir, doc.source.replace(/^@site\//, '')), path.join(outDir, md));
        const section = SECTIONS[doc.permalink.split('/')[1]] ?? 'General';
        const line = `- [${doc.title}](${siteConfig.url}${encodeURI(md)})${doc.description ? `: ${doc.description}` : ''}`;
        groups.set(section, [...(groups.get(section) ?? []), line]);
      }
      const body = [...groups].map(([section, lines]) => `## ${section}\n\n${lines.join('\n')}`).join('\n\n');
      fs.copyFileSync(path.join(siteDir, 'docs/plugins/prompt.txt'), path.join(outDir, 'plugins/prompt.md'));
      fs.writeFileSync(path.join(outDir, 'llms.txt'), `# ${siteConfig.title}\n\n> ${siteConfig.tagline}\n\n${body}\n`);
    },
  };
};
