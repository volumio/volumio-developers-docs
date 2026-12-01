import React from 'react';
import Head from '@docusaurus/Head';

// The site is the Volumio Design System's Public profile: 44 tap targets and the fluid display type.
export default function Root({children}) {
  return (
    <>
      <Head>
        <html data-profile="public" />
      </Head>
      {children}
    </>
  );
}
