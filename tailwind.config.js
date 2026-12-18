/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0B0D12',
        card: '#12151C',
        border: '#1F2430',
        accent: '#6366F1',
      },
    },
  },
  plugins: [],
}
