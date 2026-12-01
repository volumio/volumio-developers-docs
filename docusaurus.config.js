// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const prismTheme = require('./src/prism-theme');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Volumio Developers Documentation',
  tagline: 'Write Volumio plugins, control playback through the API and port Volumio to new hardware.',
  url: 'https://developers.volumio.com',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  markdown: {
    // .md pages are CommonMark, .mdx pages are MDX, as in Docusaurus 2.
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  favicon: 'img/favicon.ico',
  organizationName: 'volumio',
  projectName: 'volumio-developers-docs',

  plugins: [
    require.resolve('./plugins/llms-txt.js'),
    // `import text from './file.txt?raw'` gives the file's text: the AI prompt is one file
    // (docs/plugins/prompt.txt), copied by its button and served as /plugins/prompt.md.
    () => ({
      name: 'raw-imports',
      configureWebpack: () => ({module: {rules: [{resourceQuery: /raw/, type: 'asset/source'}]}}),
    }),
    [
      '@docusaurus/plugin-client-redirects',
      {
        // The plugin pages before the section was rewritten.
        redirects: [
          ['/plugins/plugins-overview', '/plugins'],
          ['/plugins/writing-a-plugin', '/plugins/get-started/first-plugin'],
          ['/plugins/plugin-structure', '/plugins/reference/plugin-files'],
          ['/plugins/index-js', '/plugins/reference/index-js'],
          ['/plugins/uiconfig-json', '/plugins/reference/uiconfig-json'],
          ['/plugins/music-service', '/plugins/how-to/music-service'],
          ['/plugins/toast-messages', '/plugins/how-to/toasts-and-modals'],
          ['/plugins/modals', '/plugins/how-to/toasts-and-modals'],
          ['/plugins/logging', '/plugins/how-to/logging'],
          ['/plugins/dsp-reporting', '/plugins/how-to/dsp-elements'],
          ['/plugins/third-party-user-interface', '/plugins/how-to/own-user-interface'],
          ['/plugins/plugin-publishing', '/plugins/how-to/publish'],
          ['/plugins/submission-checklist', '/plugins/reference/rules'],
          ['/plugins/ai', '/plugins'],
          ['/plugins/how-to/write-with-ai', '/plugins'],
        ].map(([from, to]) => ({from, to})),
      },
    ],
  ],

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          editUrl: 'https://github.com/volumio/volumio-developers-docs/tree/master',
          routeBasePath: '/',
        },
        theme: {
          customCss: [require.resolve('./src/css/volumio-ds/colors_and_type.css'), require.resolve('./src/css/custom.css')],
        },
        gtag: {
          trackingID: 'G-4SMHY28C24',
          anonymizeIP: true,
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'Developers',
        logo: {
          alt: 'Volumio',
          src: 'img/volumio-wordmark-light.svg',
          srcDark: 'img/volumio-wordmark-dark.svg',
        },
        items: [
          {type: 'docSidebar', sidebarId: 'plugins', label: 'Plugins', position: 'left'},
          {type: 'docSidebar', sidebarId: 'api', label: 'API', position: 'left'},
          {type: 'docSidebar', sidebarId: 'devices', label: 'Device porting', position: 'left'},
          {type: 'docSidebar', sidebarId: 'architecture', label: 'Architecture', position: 'left'},
          {type: 'docSidebar', sidebarId: 'general', label: 'More', position: 'left'},
          {href: 'https://github.com/volumio/volumio-developers-docs', label: 'GitHub', position: 'right'},
        ],
      },
      footer: {
        logo: {
          alt: 'Volumio',
          src: 'img/volumio-wordmark-light.svg',
          srcDark: 'img/volumio-wordmark-dark.svg',
          href: 'https://volumio.com',
          width: 104,
        },
        links: [
          {
            title: 'Docs',
            items: [
              {label: 'Plugins', to: '/plugins'},
              {label: 'API', to: '/api/volumio-api-overview'},
              {label: 'Device porting', to: '/devices-porting/Introduction'},
              {label: 'Architecture', to: '/Architecture/system-architecture'},
            ],
          },
          {
            title: 'Community',
            items: [
              {label: 'Community forum', href: 'https://community.volumio.com'},
              {label: 'GitHub', href: 'https://github.com/volumio'},
              {label: 'Facebook', href: 'https://www.facebook.com/volumio'},
              {label: 'Twitter', href: 'https://twitter.com/volumio'},
            ],
          },
          {
            title: 'Volumio',
            items: [
              {label: 'Volumio.com', href: 'https://volumio.com'},
              {label: 'Blog', href: 'https://volumio.org/blog'},
              {label: 'Status', href: 'https://status.volumio.com'},
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} Volumio SRL`,
      },
      prism: {
        theme: prismTheme,
      },
      // Design System: dark Modern by default; the switch cycles the system's theme, light and dark.
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      algolia: {
      // If Algolia did not provide you any appId, use 'BH4D9OD16A'
      appId: 'BH4D9OD16A',
      apiKey: '65450d3a935c90388ae8b9a18a24a777',
      indexName: 'volumio',
      contextualSearch: true,
      searchParameters: {'facetFilters': ["type:content"]},
    },
    }),
};

module.exports = config;
