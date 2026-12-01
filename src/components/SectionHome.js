import React, {useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import LineIcon from './LineIcon';
import styles from './SectionHome.module.css';

// Building blocks of a section's landing page, on the model of developers.cloudflare.com: a hero,
// the two ways to start side by side, and cards with an icon.

const COPIED_MS = 2000;

/** A button that copies `text`, and says so for two seconds. */
export function CopyButton({text, label}) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      // ponytail: a timer only resets the label; the clipboard API has no event for it.
      setTimeout(() => setCopied(false), COPIED_MS);
    });
  return (
    <button type="button" className={clsx(styles.button, styles.primary)} onClick={copy}>
      <LineIcon name={copied ? 'check' : 'copy-01'} size={20} />
      <span aria-live="polite">{copied ? 'Copied: paste it into your agent' : label}</span>
    </button>
  );
}

/** Title, lead line and an optional note at the top of a landing page. `badge` sits before the title. */
export function Hero({title, badge, children, note}) {
  return (
    <header className={styles.hero}>
      {badge && <div className={styles.heroBadge}>{badge}</div>}
      <h1 className={styles.heroTitle}>{title}</h1>
      <p className={styles.lead}>{children}</p>
      {note && <p className={styles.note}>{note}</p>}
    </header>
  );
}

/** One way to start: icon, title, one line, numbered steps, and the action that starts it. */
function Path({id, icon, title, text, steps, action}) {
  return (
    <section id={id} className={styles.path} aria-labelledby={`${id}-title`}>
      <span className={styles.pathIcon}>
        <LineIcon name={icon} size={24} />
      </span>
      <h2 id={`${id}-title`} className={styles.pathTitle}>
        {title}
      </h2>
      <p className={styles.pathText}>{text}</p>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <div className={styles.pathAction}>{action}</div>
    </section>
  );
}

/** The two ways to build a plugin, side by side: ask a coding agent, or write the code. */
export function StartPaths({prompt, firstPlugin}) {
  // Other pages link to the agent path by its id.
  useBrokenLinks().collectAnchor('build-with-your-ai-agent');
  return (
    <div className={styles.paths}>
      <Path
        id="build-with-your-ai-agent"
        icon="stars-02"
        title="Ask your AI agent"
        text="A coding agent builds the plugin for you and follows the plugin rules."
        steps={[
          'Copy the prompt with the button below.',
          'Paste it into Claude Code, Codex, Cursor or Copilot.',
          'Tell the agent what your plugin should do.',
        ]}
        action={<CopyButton text={prompt} label="Copy prompt for your agent" />}
      />
      <Path
        id="write-the-code"
        icon="terminal"
        title="Write the code yourself"
        text="The plugin SDK creates the plugin, checks it and installs it on your Volumio."
        steps={['Create the plugin with init.', 'Run the store’s checks with check.', 'Install it on your Volumio with deploy.']}
        action={
          <Link to={firstPlugin} className={clsx(styles.button, styles.tonal)}>
            Build your first plugin
            <LineIcon name="arrow-right" size={20} />
          </Link>
        }
      />
    </div>
  );
}

/** Cards with an icon, a title and one line; the whole card is the link. */
export function Cards({items}) {
  return (
    <ul className={styles.cards}>
      {items.map(({icon, title, to, text}) => (
        <li key={to} className={styles.card}>
          <span className={styles.cardIcon}>
            <LineIcon name={icon} size={20} />
          </span>
          <span className={styles.cardBody}>
            <Link to={to} className={styles.cardTitle}>
              {title}
            </Link>
            <span className={styles.cardText}>{text}</span>
          </span>
          <LineIcon name="chevron-right" size={20} className={styles.chevron} />
        </li>
      ))}
    </ul>
  );
}
