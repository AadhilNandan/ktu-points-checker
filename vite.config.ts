import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';

// In the production build, a strict Content-Security-Policy is injected.
// connect-src 'self' means the page physically cannot send data to any other
// server, so certificates can never leave the user's device.
function privacyCsp(): Plugin {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval' blob:",
    "worker-src 'self' blob:",
    "connect-src 'self' blob: data:",
    "img-src 'self' blob: data:",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ');
  return {
    name: 'privacy-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<head>',
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), privacyCsp()],
  base: './',
});
