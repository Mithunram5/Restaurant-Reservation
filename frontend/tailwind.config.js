/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        success: '#10B981',
        danger: '#F43F5E',
        background: '#F5F7FF',
        card: '#FFFFFF',
        accent: '#F59E0B',
      },
      boxShadow: {
        soft: '0 12px 35px rgba(99, 102, 241, 0.12)',
      },
    },
  },
  plugins: [],
};
