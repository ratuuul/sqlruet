/**
 * A custom pair of syntax themes built to sit inside the SQLRuet palette.
 *
 * The stock light theme used red keywords, which fought the site's electric
 * blue; the dark theme was pleasant but generic. These themes keep keywords
 * blue, strings mint, numbers amber and aggregate functions violet, so a query
 * reads like the rest of the page instead of like a pasted editor.
 */

const shared = (palette, type) => ({
  type,
  colors: {
    'editor.background': palette.background,
    'editor.foreground': palette.foreground,
    'editorLineNumber.foreground': palette.faint,
    'editorLineNumber.activeForeground': palette.muted,
    'editor.selectionBackground': palette.selection,
    'editor.lineHighlightBackground': palette.line,
    'editorCursor.foreground': palette.keyword,
    'editorGroupHeader.tabsBackground': palette.background,
    'titleBar.activeBackground': palette.background,
    'titleBar.activeForeground': palette.muted,
    'titleBar.border': palette.border,
    'button.background': palette.line,
    'button.foreground': palette.foreground,
  },
  tokenColors: [
    {
      scope: ['string', 'string.quoted', 'string.template'],
      settings: { foreground: palette.string },
    },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other.symbol', 'support.constant'],
      settings: { foreground: palette.number },
    },
    {
      // SQL's grammar scopes every table and column name this way. Keep them
      // close to the body ink so keywords, strings and functions stay loud.
      scope: ['constant.other.database-name', 'constant.other.table-name'],
      settings: { foreground: palette.identifier },
    },
    {
      scope: ['support.function', 'entity.name.function', 'variable.function', 'meta.function-call'],
      settings: { foreground: palette.function },
    },
    {
      scope: ['entity.name.type', 'support.type', 'support.class', 'entity.other.inherited-class', 'storage.type'],
      settings: { foreground: palette.type },
    },
    {
      scope: ['keyword', 'storage', 'storage.modifier', 'keyword.other'],
      settings: { foreground: palette.keyword },
    },
    {
      scope: ['keyword.operator', 'punctuation.operator'],
      settings: { foreground: palette.operator },
    },
    {
      scope: ['punctuation', 'meta.brace'],
      settings: { foreground: palette.punctuation },
    },
    {
      scope: ['entity.name.tag', 'support.variable.property', 'variable.other.property', 'variable.other.object', 'variable.parameter'],
      settings: { foreground: palette.variable },
    },
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: palette.comment, fontStyle: 'italic' },
    },
    {
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: palette.danger },
    },
  ],
});

export const lightTheme = {
  name: 'sqlruet-light',
  displayName: 'SQLRuet Light',
  ...shared(
    {
      background: '#f3f1eb',
      foreground: '#24262c',
      border: '#ddd9cf',
      faint: '#a3a6ad',
      muted: '#686c75',
      identifier: '#30343c',
      keyword: '#1d4fd8',
      operator: '#0b7285',
      function: '#7c3aed',
      string: '#087f5b',
      number: '#a8540b',
      type: '#0b7285',
      variable: '#3a3f49',
      punctuation: '#6d727c',
      comment: '#8a8f99',
      selection: '#dbe4fb',
      line: '#eae7df',
      danger: '#b4232a',
    },
    'light',
  ),
};

export const darkTheme = {
  name: 'sqlruet-dark',
  displayName: 'SQLRuet Dark',
  ...shared(
    {
      background: '#0b0d12',
      foreground: '#dfe4ee',
      border: '#262a33',
      faint: '#687080',
      muted: '#9aa2b2',
      identifier: '#dfe5f2',
      keyword: '#8fb0ff',
      operator: '#7bd6c3',
      function: '#c7a4ff',
      string: '#85dca6',
      number: '#f1c56f',
      type: '#79d0df',
      variable: '#d5dded',
      punctuation: '#8d96a8',
      comment: '#757e90',
      selection: '#1d2b4d',
      line: '#12151c',
      danger: '#ff8d93',
    },
    'dark',
  ),
};
