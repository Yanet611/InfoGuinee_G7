/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'guinee-green': '#009A44',
                'guinee-green-surface': 'rgba(0, 154, 68, 0.1)',
                'guinee-green-glow': 'rgba(0, 154, 68, 0.4)',
                'guinee-green-deep': '#008139',
                'guinee-red': '#CE1126',
                'guinee-red-surface': 'rgba(206, 17, 38, 0.1)',
                'guinee-red-glow': 'rgba(206, 17, 38, 0.4)',
                'guinee-yellow': '#FCD116',
                'bg-dark': '#000000',
                'bg-card': '#0a0a0c',
                'bg-surface': '#121214',
                'text-primary': '#ffffff',
                'text-secondary': '#94a3b8',
                'text-muted': '#64748b',
            },
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
                display: ['Plus Jakarta Sans', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
