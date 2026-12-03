import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Both apps read one file. Vite exposes only VITE_ variables to browser code.
const envDir = fileURLToPath(new URL('../render-mongodb-app', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, '');
  const proxy = {
    '/api': {
      target: env.API_PROXY_TARGET || `http://localhost:${env.PORT || 3000}`,
      changeOrigin: true,
      rewrite: path => path.replace(/^\/api/, ''),
    },
  };
  return {
    plugins: [tailwindcss()],
    envDir,
    server: { port: 5173, strictPort: true, proxy },
    preview: { proxy },
  };
});
