import React, {useId} from 'react';
import clsx from 'clsx';
import styles from './Badge.module.css';

// A Design System badge (12/16 caps, pill). `tone="new"` is the tonal green. With `tip`, the badge
// takes keyboard focus and shows a tooltip (K18) on hover and focus; `tipAlign="center"` centres it on a
// centred badge, so it stays on screen.
export default function Badge({children, tone = 'neutral', tip, tipAlign = 'start', className}) {
  const id = useId();
  const badge = (
    <span
      className={clsx(styles.badge, styles[tone], className)}
      tabIndex={tip ? 0 : undefined}
      aria-describedby={tip ? id : undefined}>
      {children}
    </span>
  );
  if (!tip) return badge;
  return (
    <span className={styles.anchor}>
      {badge}
      <span role="tooltip" id={id} className={clsx(styles.tip, tipAlign === 'center' && styles.tipCenter)}>
        {tip}
      </span>
    </span>
  );
}
