import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import LineIcon from '@site/src/components/LineIcon';
import styles from './index.module.css';

const SECTIONS = [
  {
    title: 'Plugins',
    text: 'Add music services, hardware control and new features to Volumio.',
    to: '/plugins/plugins-overview',
  },
  {
    title: 'API',
    text: 'Control playback and read the player state over REST, WebSocket and the command line.',
    to: '/api/volumio-api-overview',
  },
  {
    title: 'Device porting',
    text: 'Build a Volumio image for a new board: U-Boot, kernel and the platform folder.',
    to: '/devices-porting/Introduction',
  },
  {
    title: 'Architecture',
    text: 'How the system and its file system fit together.',
    to: '/Architecture/system-architecture',
  },
];

export default function Home() {
  return (
    <Layout description="Write Volumio plugins, control playback through the API and port Volumio to new hardware.">
      <main className={styles.page}>
        <header className={styles.hero}>
          <h1 className="type-display">
            Build on <span className="hl">Volumio</span>
          </h1>
          <p className="type-lead">
            Write plugins, control playback through the API and port Volumio to new hardware.
          </p>
        </header>
        <ul className={styles.cards}>
          {SECTIONS.map(({title, text, to}) => (
            <li key={to}>
              <Link className={styles.card} to={to}>
                <span className={styles.text}>
                  <span className={styles.title}>{title}</span>
                  <span className={styles.body}>{text}</span>
                </span>
                <LineIcon name="chevron-right" size={20} className={styles.chev} />
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}
