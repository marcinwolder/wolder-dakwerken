// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// https://astro.build/config
export default defineConfig({
  site: 'https://marcinwolder.github.io',
  base: '/wolder-dakwerken',
  integrations: [react()],
  devToolbar: { enabled: false },

  vite: {
    // `astro build` writes production React to the dependency cache. If it shared the cache with a
    // running dev server, no island would start there, so the build gets its own directory.
    cacheDir: process.argv.includes('build') ? 'node_modules/.vite-build' : 'node_modules/.vite',
    // HTTPS with a self-signed certificate, for the dev server only. Phones need it
    // for geolocation, which browsers block on http pages opened by IP address.
    plugins: [tailwindcss(), basicSsl()],
    // Without this Vite finds these deps late (the map is imported lazily, each page has its own
    // islands) and re-optimizes mid-session. Islands then fail to hydrate with
    // "504 Outdated Optimize Dep" until a reload. List every third-party import here.
    optimizeDeps: {
      include: [
        '@hookform/resolvers/zod',
        '@nanostores/react',
        'classnames',
        '@react-three/drei',
        '@react-three/fiber',
        'three',
        'leaflet',
        'libphonenumber-js',
        'libphonenumber-js/mobile/examples',
        'nanostores',
        'react-hook-form',
        'react-icons/bs',
        'react-icons/fa',
        'react-icons/fa6',
        'react-icons/io5',
        'react-leaflet',
        'zod'
      ]
    }
  }
});