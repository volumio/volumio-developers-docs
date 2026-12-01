import React from 'react';
import Badge from './Badge';

export const FORUM_URL = 'https://community.volumio.com/c/plugins/53';

// The plugin section is in beta: its pages carry this badge, and its tooltip says what that means.
export default function BetaBadge({className, tipAlign}) {
  return (
    <Badge tone="new" className={className} tipAlign={tipAlign} tip="The plugin SDK and these pages are new. They change with each release, as developers use them and tell us what works.">
      Beta
    </Badge>
  );
}
