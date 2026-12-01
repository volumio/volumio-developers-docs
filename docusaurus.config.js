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

  plugins: [require.resolve('./plugins/llms-txt.js')],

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
              {label: 'Plugins', to: '/plugins/plugins-overview'},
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
