// Code samples in role tokens only (the Design System has no syntax colours): ink on the card fill, comments a step
// down, punctuation between them. Follows the light and dark themes on its own.
module.exports = {
  plain: {color: 'var(--content-primary)', backgroundColor: 'var(--bg-secondary)'},
  styles: [
    {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: 'var(--content-tertiary)', fontStyle: 'italic'}},
    {types: ['punctuation', 'operator'], style: {color: 'var(--content-secondary)'}},
  ],
};
