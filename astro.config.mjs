import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// La dirección pública sale de SITE_URL o, en Vercel, del dominio de producción del proyecto.
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: dominio } = process.env;

export default defineConfig({
  site: SITE_URL ?? (dominio ? `https://${dominio}` : 'http://localhost:4321'),
  trailingSlash: 'always',
  integrations: [sitemap()],
  // Nada en línea: así la política de seguridad no necesita excepciones.
  build: { inlineStylesheets: 'never' },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
