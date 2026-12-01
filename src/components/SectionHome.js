import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import LineIcon from './LineIcon';
import styles from './SectionHome.module.css';

// Building blocks of a section's landing page, on the model of developers.cloudflare.com: a hero with
// two actions, the AI agent card, guide cards with a caps label, and help cards.

const COPIED_MS = 2000;

/** A button that copies `text`, and says so for two seconds. */
export function CopyButton({text, label, className}) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      // ponytail: a timer only resets the label; the clipboard API has no event for it.
      setTimeout(() => setCopied(false), COPIED_MS);
    });
  return (
    <button type="button" className={className ?? `${styles.button} ${styles.tonal}`} onClick={copy}>
      <LineIcon name={copied ? 'check' : 'copy-01'} size={20} />
      <span aria-live="polite">{copied ? 'Copied' : label}</span>
    </button>
  );
}

/** Title, lead line and actions at the top of a landing page. `badge` sits before the title. */
export function Hero({title, badge, children, actions}) {
  return (
    <header className={styles.hero}>
      {badge && <div className={styles.heroBadge}>{badge}</div>}
      <h1 className={styles.heroTitle}>{title}</h1>
      <p className={styles.lead}>{children}</p>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}

/** The primary action of a view, as a link. */
export function PrimaryLink({to, children}) {
  return (
    <Link to={to} className={`${styles.button} ${styles.primary}`}>
      {children}
    </Link>
  );
}

/** The AI agent card: copy the prompt on the left, the code-first path on the right. */
export function AgentCard({id, title, children, prompt, aside, asideTo, asideLabel}) {
  // Other pages link to the card by its id.
  useBrokenLinks().collectAnchor(id);
  return (
    <section id={id} className={styles.agent} aria-labelledby={`${id}-title`}>
      <div className={styles.agentMain}>
        <span className={styles.agentIcon}>
          <LineIcon name="stars-02" size={24} />
        </span>
        <h2 id={`${id}-title`} className={styles.agentTitle}>
          {title}
        </h2>
        <p className={styles.agentText}>{children}</p>
        <div className={styles.actions}>
          <CopyButton text={prompt} label="Copy prompt" />
          <Link to="pathname:///plugins/prompt.md" className={styles.textLink}>
            View the prompt
          </Link>
        </div>
      </div>
      <div className={styles.agentAside}>
        <p className={styles.asideText}>{aside}</p>
        <Link to={asideTo} className={`${styles.button} ${styles.tonal}`}>
          {asideLabel}
          <LineIcon name="arrow-right" size={20} />
        </Link>
      </div>
    </section>
  );
}

/** A grid of guide cards: caps label, icon, title, one line, and the whole card is the link. */
export function GuideCards({items}) {
  return (
    <ul className={styles.guides}>
      {items.map(({label, icon, title, to, text}) => (
        <li key={to} className={styles.guide}>
          <span className={styles.guideHead}>
            <LineIcon name={icon} size={20} className={styles.guideIcon} />
            <span className={styles.eyebrow}>{label}</span>
          </span>
          <Link to={to} className={styles.guideTitle}>
            {title}
          </Link>
          <span className={styles.guideText}>{text}</span>
          <span className={styles.guideMore} aria-hidden="true">
            Read <LineIcon name="arrow-right" size={16} />
          </span>
        </li>
      ))}
    </ul>
  );
}
