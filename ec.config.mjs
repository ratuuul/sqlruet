import { defineEcConfig } from 'astro-expressive-code';
import { lightTheme, darkTheme } from './ec-themes.mjs';

const languageLabels = {
  sql: 'SQL',
  mysql: 'SQL',
  bash: 'BASH',
  sh: 'SHELL',
  shell: 'SHELL',
  json: 'JSON',
  js: 'JAVASCRIPT',
  javascript: 'JAVASCRIPT',
  ts: 'TYPESCRIPT',
  typescript: 'TYPESCRIPT',
  py: 'PYTHON',
  python: 'PYTHON',
  html: 'HTML',
  css: 'CSS',
  text: 'TEXT',
};

/**
 * Give every block a small language tab in the frame header. Expressive Code
 * only draws a header when a block has a title, so this turns a bare frame into
 * a properly labelled snippet without asking authors to repeat themselves.
 */
const languageTitle = () => ({
  name: 'sqlruet-language-title',
  hooks: {
    preprocessMetadata: ({ codeBlock }) => {
      if (codeBlock.props.title) return;
      codeBlock.props.title =
        languageLabels[codeBlock.language] ?? codeBlock.language.toUpperCase();
    },
  },
});

/**
 * One coordinated pair of code themes. Expressive Code renames each theme to
 * its `type` ("light" / "dark") so the site's `data-theme` attribute on <html>
 * switches syntax colours along with everything else.
 */
export default defineEcConfig({
  themes: [lightTheme, darkTheme],
  useDarkModeMediaQuery: false,
  customizeTheme: (theme) => {
    theme.name = theme.type;
    return theme;
  },
  plugins: [languageTitle()],
  styleOverrides: {
    codeFontFamily:
      "'JetBrains Mono', 'Bornomala', ui-monospace, SFMono-Regular, monospace",
    uiFontFamily: 'var(--font-sans)',
    codeFontSize: '0.875rem',
    codeLineHeight: '1.7',
    codePaddingBlock: '1.15rem',
    codePaddingInline: '1.25rem',
    uiFontSize: '0.75rem',
    borderRadius: '14px',
    borderWidth: '1px',
    borderColor: 'var(--code-border)',
    codeBackground: 'var(--code-bg)',
    codeForeground: 'var(--code-fg)',
    gutterForeground: 'var(--text-faint)',
    gutterBorderColor: 'var(--code-border)',
    frames: {
      shadowColor: 'transparent',
      frameBoxShadowCssValue: 'none',
      editorActiveTabIndicatorTopColor: 'transparent',
      editorActiveTabIndicatorBottomColor: 'transparent',
    },
  },
});
