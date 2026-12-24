import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tg: {
          bg: 'var(--tg-bg)',
          secondary: 'var(--tg-secondary-bg)',
          surface: 'var(--tg-surface)',
          text: 'var(--tg-text)',
          hint: 'var(--tg-hint)',
          button: 'var(--tg-button)',
          buttonText: 'var(--tg-button-text)',
          border: 'var(--tg-border)',
        },
        accent: {
          primary: '#2979FF',
          success: '#00E676',
          error: '#FF5252',
          warning: '#FF9100',
          purple: '#B388FF',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      borderRadius: {
        card: '1rem',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(0, 0, 0, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
