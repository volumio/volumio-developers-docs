import React, {useState} from 'react';
import Footer from '@theme-original/DocItem/Footer';
import LineIcon from '@site/src/components/LineIcon';
import styles from './styles.module.css';

const ANSWERS = [
  {value: 'yes', label: 'Yes'},
  {value: 'no', label: 'No'},
];

// "Was this page helpful?" under every page. A vote goes to Google Analytics as docs_feedback
// (helpful: yes | no, page: the path); the site loads gtag in production builds only.
function Feedback() {
  const [answer, setAnswer] = useState(null);
  const vote = (value) => {
    if (value === answer) return;
    setAnswer(value);
    window.gtag?.('event', 'docs_feedback', {helpful: value, page: window.location.pathname});
  };
  return (
    <section className={styles.card} aria-labelledby="feedback-title">
      <h2 id="feedback-title" className={styles.question}>Was this page helpful?</h2>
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

export default function FooterWrapper(props) {
  return (
    <>
      <Feedback />
      <Footer {...props} />
    </>
  );
}
