/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./src/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                background: '#F4F8FF',
                accent: '#3392FF',
                borderDark: '#0F1B3D',
                surface: '#E3EEFF',
                surfaceLight: '#FFFFFF',
                textPrimary: '#0F1B3D',
                textSecondary: '#5B6785',
                success: '#4FB477',
                danger: '#E5584F',
            }
        },
    },
    plugins: [],
}
