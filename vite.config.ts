import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = parseInt(process.env.PORT || env.PORT || '3000', 10);
  const host = process.env.HOST || env.HOST || '0.0.0.0';

  return {
    plugins: [react()],
    server: {
      port,
      host,
      strictPort: false,
    },
    preview: {
      port,
      host,
    },
  };
});
