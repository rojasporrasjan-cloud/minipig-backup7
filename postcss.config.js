// postcss.config.js
module.exports = {
  plugins: {
    '@tailwindcss/postcss': {}, // <-- CORRECCIÓN: Usar el nombre del paquete correcto
    'autoprefixer': {},
  },
}