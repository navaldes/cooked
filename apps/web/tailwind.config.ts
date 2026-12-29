import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './hooks/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: 'var(--brand)',
        accent: 'var(--accent)',
      },
      backgroundImage: {
        'grad-a': 'linear-gradient(135deg, #EC4899, #8B5CF6)',
        'grad-b': 'linear-gradient(135deg, #3B82F6, #10B981)',
        'grad-c': 'linear-gradient(135deg, #F59E0B, #EF4444)',
        'grad-d': 'linear-gradient(135deg, #6366F1, #EC4899)',
      },
    },
  },
  plugins: [],
}

export default config
