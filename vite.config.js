import { defineConfig } from 'vite';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

// Huella del contenido de los datos 3D: cambia solo si cambian los archivos (ver src/app/map3d/datos.js)
const huella = () => { const h = createHash('sha1'); for (const d of ['public/data/zona', 'public/brand/textures']) for (const f of readdirSync(resolve(__dirname, d), { withFileTypes: true }).filter((x) => x.isFile()).map((x) => x.name).sort()) h.update(f).update(readFileSync(join(__dirname, d, f))); return h.digest('hex').slice(0, 10); };

// Arquitectura de carga rápida: shell mínimo + chunks por función.
//  · maplibre-gl, gsap/lenis y supabase-js van en chunks propios (solo se bajan donde se usan)
//  · cuenta / negocio / admin se cargan con import() cuando se visitan
export default defineConfig({
  define: { __ZONA__: JSON.stringify(huella()) },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: { landing: resolve(__dirname, 'index.html'), app: resolve(__dirname, 'app.html') },
      output: {
        manualChunks(id) {
          if (id.includes('maplibre-gl')) return 'vendor-map';
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('@supabase')) return 'vendor-supabase';
          if (id.includes('gsap/Flip')) return 'vendor-flip';   // solo lo usa la ruta de "Cómo funciona"
          if (id.includes('gsap') || id.includes('lenis')) return 'vendor-motion';
        },
      },
    },
  },
  server: { host: true, port: 5180, strictPort: true },
});
