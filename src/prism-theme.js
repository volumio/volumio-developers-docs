// Code samples: the Design System has no syntax colours, so the site maps them onto role tokens
// (--syntax-* in custom.css). They follow the light and dark themes on their own.
module.exports = {
  plain: {color: 'var(--content-primary)', backgroundColor: 'var(--bg-secondary)'},
  styles: [
    {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: 'var(--syntax-comment)', fontStyle: 'italic'}},
    {types: ['punctuation', 'operator'], style: {color: 'var(--syntax-punctuation)'}},
    {types: ['keyword', 'builtin', 'important', 'atrule'], style: {color: 'var(--syntax-keyword)'}},
    {types: ['string', 'char', 'attr-value', 'regex', 'template-string', 'url'], style: {color: 'var(--syntax-string)'}},
    {types: ['number', 'boolean', 'constant', 'symbol'], style: {color: 'var(--syntax-number)'}},
    {types: ['function', 'class-name'], style: {color: 'var(--syntax-function)'}},
    {types: ['tag', 'property', 'attr-name', 'selector'], style: {color: 'var(--syntax-tag)'}},
    {types: ['inserted'], style: {color: 'var(--content-success)'}},
    {types: ['deleted'], style: {color: 'var(--content-error)'}},
  ],
};
