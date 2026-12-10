import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relative : le site fonctionne sur GitHub Pages (/guide-lol/) comme sur n'importe quel hébergeur statique.
export default defineConfig({
  base: './',
  plugins: [react()],
})
