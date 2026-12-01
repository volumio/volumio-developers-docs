import React from 'react';
import TOCDesktop from '@theme-original/DocItem/TOC/Desktop';
import Link from '@docusaurus/Link';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import LineIcon from '@site/src/components/LineIcon';
import PageFeedback from '@site/src/components/PageFeedback';
import {FORUM_URL} from '@site/src/components/PluginsBeta';
import styles from './styles.module.css';

const ISSUES_URL = 'https://github.com/volumio/volumio-developers-docs/issues/new';

// The right rail, as on developers.cloudflare.com: the table of contents, "Was this page helpful?",
// and links to edit the page or give feedback. Plugin pages send feedback to the Plugins forum,
// the rest to the docs repository's issues.
export default function TOCDesktopWrapper(props) {
  const {metadata} = useDoc();
  const isPlugins = metadata.permalink.startsWith('/plugins');
  return (
    <div className={styles.rail}>
      <TOCDesktop {...props} />
      <div className={styles.extras}>
        <PageFeedback variant="rail" />
        <ul className={styles.links}>
          {metadata.editUrl && (
            <li>
              <Link to={metadata.editUrl} className={styles.link}>
                <LineIcon name="edit-03" size={16} />
                Edit page
              </Link>
            </li>
          )}
          <li>
            <Link to={isPlugins ? FORUM_URL : ISSUES_URL} className={styles.link}>
              <LineIcon name="message-chat-circle" size={16} />
              {isPlugins ? 'Give feedback in the forum' : 'Report an issue'}
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
