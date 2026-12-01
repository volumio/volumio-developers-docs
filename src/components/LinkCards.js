import React, {Children, cloneElement, isValidElement} from 'react';
import styles from './LinkCards.module.css';

// Drops the ": " between each link and its line: the card shows them on two lines.
const withoutColon = (children) =>
  Children.map(children, (child) => {
    if (typeof child === 'string') return child.replace(/^:\s*/, '');
    if (!isValidElement(child) || child.props.children === undefined) return child;
    return cloneElement(child, {}, withoutColon(child.props.children));
  });

// Shows a Markdown list of links as Design System cards (K11), as on the home page. Each item is
// "[Title](/path): one line", so the page's Markdown copy keeps a plain list.
export default function LinkCards({children}) {
  return <div className={styles.cards}>{withoutColon(children)}</div>;
}
