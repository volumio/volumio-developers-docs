import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import PageFeedback from '@site/src/components/PageFeedback';
import styles from '@site/src/components/PageFeedback.module.css';

// The feedback card under every page. When the page has a table of contents, wide screens show the
// question in the right rail instead (DocItem/TOC/Desktop), so the card stays for narrow screens.
export default function FooterWrapper(props) {
  const {toc, frontMatter} = useDoc();
  const inRail = !frontMatter.hide_table_of_contents && toc.length > 0;
  return (
    <>
      <PageFeedback className={inRail ? styles.narrowOnly : undefined} />
      <Footer {...props} />
    </>
  );
}
