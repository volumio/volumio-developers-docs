# Volumio Developer Documentation

This documentation is built using [Docusaurus 2](https://docusaurus.io/), a modern static website generator.

### Launch the documentation locally

Install [Node.js](https://nodejs.org/en/download/)

Node.js version 14.0.0 is needed. A good tool to use to install the appropriate node version is [NVM](https://github.com/nvm-sh/nvm)

```bash
nvm install 14.0.0
nvm use 14.0.0
```


Clone the Documentation

```bash
git clone https://github.com/volumio/volumio-developers-docs.git
```

Install prerequisites (only once):

```bash
cd volumio-developers-docs
npm install
```

Start the documentation server locally:

```bash
npx docusaurus start
```

Open `http://localhost:3000` to view the documentation as you work on it.

### Notes on deployment

This documentation is hosted at https://developers.volumio.com on Cloudflare Workers. Workers Builds deploys `master` on every push, and each pull request gets a preview on a `*.developers.volumio.com` address. The Worker is configured in `wrangler.jsonc`.
