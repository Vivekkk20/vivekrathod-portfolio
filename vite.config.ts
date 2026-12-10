import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

function localContactApiPlugin(mode: string): Plugin {
  const applyEnv = () => {
    const env = loadEnv(mode, process.cwd(), '');
    for (const key of [
      'EMAILJS_SERVICE_ID',
      'EMAILJS_TEMPLATE_ID',
      'EMAILJS_PUBLIC_KEY',
      'EMAILJS_PRIVATE_KEY',
      'RESEND_API_KEY',
      'RESEND_FROM_EMAIL',
      'CONTACT_FROM_EMAIL',
      'CONTACT_TO_EMAIL',
    ]) {
      if (env[key] && !process.env[key]) {
        process.env[key] = env[key];
      }
    }
  };

  const attachMiddleware = (middlewares: { use: (path: string, fn: any) => void }) => {
    middlewares.use('/api/contact', async (req: any, res: any) => {
      try {
        applyEnv();
        const { default: contactHandler } = await import('./api/contact');
        await contactHandler(req, res);
      } catch (err) {
        console.error('[vite-contact-api]', err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, error: 'Internal server error.' }));
        }
      }
    });
  };

  return {
    name: 'local-contact-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  plugins: [react(), localContactApiPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: isSsrBuild
    ? {
        emptyOutDir: true,
      }
    : {
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom', 'react-router-dom'],
              three: ['three'],
              lucide: ['lucide-react'],
            },
          },
        },
      },
}));
