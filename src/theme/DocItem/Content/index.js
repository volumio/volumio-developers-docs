import React, {useState} from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import MDXContent from '@theme/MDXContent';
import LineIcon from '@site/src/components/LineIcon';
import BetaBadge from '@site/src/components/PluginsBeta';
import styles from './styles.module.css';

const COPIED_MS = 2000;

// The page's Markdown copy, written next to it by plugins/llms-txt.js: /plugins/cli.md for /plugins/cli.
const markdownUrl = (permalink) => `${permalink.replace(/\/$/, '')}.md`;

function CopyMarkdown({url}) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    fetch(url)
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))
      .then((text) => navigator.clipboard.writeText(text))
      .then(() => {
        setCopied(true);
        // ponytail: a timer only resets the label.
        setTimeout(() => setCopied(false), COPIED_MS);
      });
  return (
    <button type="button" className={styles.action} onClick={copy}>
      <LineIcon name={copied ? 'check' : 'copy-01'} size={16} />
      <span aria-live="polite">{copied ? 'Copied' : 'Copy as Markdown'}</span>
    </button>
  );
}

// Under the title, as on developers.cloudflare.com: the plugin section's Beta badge, and the page
// as Markdown, to copy or to open (for coding agents and LLMs).
function PageMeta() {
  const {metadata} = useDoc();
  const url = markdownUrl(metadata.permalink);
  return (
    <div className={styles.meta}>
      {metadata.permalink.startsWith('/plugins') && <BetaBadge />}
      <CopyMarkdown url={url} />
      <Link to={`pathname://${url}`} className={styles.action}>
        <LineIcon name="file-code-01" size={16} />
        View as Markdown
      </Link>
    </div>
  );
}

/**
 Title can be declared inside md content or declared through front matter and added manually. To
 make both cases consistent, the added title is added under the same div.markdown block. We render
 a "synthetic title" (and the page meta under it) unless the page hides its title or has its own h1.
*/
function useSyntheticTitle() {
  const {metadata, frontMatter, contentTitle} = useDoc();
  return !frontMatter.hide_title && typeof contentTitle === 'undefined' ? metadata.title : null;
}

export default function DocItemContent({children}) {
  const syntheticTitle = useSyntheticTitle();
  return (
    <div className={clsx(ThemeClassNames.docs.docMarkdown, 'markdown')}>
      {syntheticTitle && (
        <header className={styles.header}>
          <Heading as="h1">{syntheticTitle}</Heading>
          <PageMeta />
        </header>
      )}
      <MDXContent>{children}</MDXContent>
    </div>
  );
}
