import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { VITE_API_PROXY_TARGET } = loadEnv(mode, process.cwd());
  const proxy = { '/api/v1': VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000' };

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  };
});
