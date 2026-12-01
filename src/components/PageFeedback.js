import React, {useId, useState} from 'react';
import clsx from 'clsx';
import LineIcon from './LineIcon';
import styles from './PageFeedback.module.css';

const ANSWERS = [
  {value: 'yes', label: 'Yes'},
  {value: 'no', label: 'No'},
];

// "Was this page helpful?". A vote goes to Google Analytics as docs_feedback (helpful: yes | no,
// page: the path); the site loads gtag in production builds only. `variant="rail"` is the right
// rail's compact form; `className` lets the card under the page hide on wide screens.
export default function PageFeedback({variant = 'card', className}) {
  const [answer, setAnswer] = useState(null);
  const titleId = useId();
  const vote = (value) => {
    if (value === answer) return;
    setAnswer(value);
    window.gtag?.('event', 'docs_feedback', {helpful: value, page: window.location.pathname});
  };
  return (
    <section className={clsx(styles[variant], className)} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.question}>
        Was this page helpful?
      </h2>
      <div className={styles.chips}>
        {ANSWERS.map(({value, label}) => (
          <button
            key={value}
            type="button"
            className={styles.chip}
            aria-pressed={answer === value}
            onClick={() => vote(value)}>
            {answer === value && <LineIcon name="check" size={16} />}
            {label}
          </button>
        ))}
      </div>
      <p className={styles.thanks} role="status">
        {answer && 'Thanks for letting us know.'}
      </p>
    </section>
  );
}
