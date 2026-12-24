import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

/** A tailor's workroom: plain walls, black ink, and one yellow for what is chosen. The color belongs to the clothes. */
export const theme = defineTheme({
  name: 'getup',
  extends: neutralTheme,
  // Set here and not as tokens: Astryx builds a second set of type tokens for touch screens from this.
  typography: { body: { family: 'Special Gothic', fallbacks: '"Helvetica Neue", Arial, sans-serif' }, heading: { family: 'Special Gothic', fallbacks: '"Helvetica Neue", Arial, sans-serif' } },
  tokens: {
    '--color-accent': ['#171714', '#f3f3ef'], '--color-on-accent': ['#ffffff', '#171714'],
    '--color-background-body': ['#f5f1e8', '#191714'], '--color-background-surface': ['#fffdf8', '#24211d'], '--color-background-card': ['#fffdf8', '#24211d'], '--color-background-popover': ['#fffdf8', '#2d2a25'], '--color-background-muted': ['#ebe5d9', '#322f29'],
    '--color-text-primary': ['#171714', '#f3f3ef'], '--color-text-secondary': ['#5e5e58', '#b0b0a8'], '--color-border': ['#1717141a', '#f3f3ef1f'], '--color-border-emphasized': ['#17171438', '#f3f3ef3d'], '--color-border-control': ['#8b8b84', '#7d7d76'],
    '--color-icon-primary': ['#171714', '#f3f3ef'], '--color-icon-secondary': ['#5e5e58', '#b0b0a8'],
    '--font-size-base': '1rem', '--font-size-sm': '0.875rem', '--font-size-xs': '0.8125rem',
    '--size-element-sm': '36px', '--size-element-md': '44px', '--size-element-lg': '52px',
    '--radius-element': '10px', '--radius-container': '16px', '--radius-page': '20px',
  },
});
