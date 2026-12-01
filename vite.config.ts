import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Bundles all compiled CSS & JS directly into a single self-contained dist/index.html
      {
        name: 'inline-single-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const indexPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(indexPath)) {
            return;
          }

          let html = fs.readFileSync(indexPath, 'utf-8');

          // Inline all stylesheet <link rel="stylesheet" ... href="...">
          html = html.replace(
            /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
            (match, href: string) => {
              if (/^https?:\/\//i.test(href)) return match;
              const cleanHref = href.replace(/^\.\//, '').replace(/^\//, '');
              const cssPath = path.resolve(distDir, cleanHref);
              if (fs.existsSync(cssPath)) {
                const css = fs.readFileSync(cssPath, 'utf-8');
                return `<style>${css}</style>`;
              }
              return match;
            },
          );

          // Inline all compiled JS <script type="module" ... src="..."></script>
          // and place them right before </body> so <div id="root"> is guaranteed ready.
          const inlinedScripts: string[] = [];
          html = html.replace(
            /<script\b[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi,
            (match, src: string) => {
              if (/^https?:\/\//i.test(src)) return match;
              const cleanSrc = src.replace(/^\.\//, '').replace(/^\//, '');
              const jsPath = path.resolve(distDir, cleanSrc);
              if (fs.existsSync(jsPath)) {
                const js = fs
                  .readFileSync(jsPath, 'utf-8')
                  .replace(/<\/script/gi, '<\\/script');
                inlinedScripts.push(`<script type="module">${js}</script>`);
                return '';
              }
              return match;
            },
          );

          if (inlinedScripts.length > 0) {
            html = html.replace(
              /<\/body>/i,
              () => `${inlinedScripts.join('\n')}\n  </body>`,
            );
          }

          // Remove any leftover modulepreload links for inlined chunks
          html = html.replace(
            /<link\b[^>]*rel=["']modulepreload["'][^>]*>/gi,
            '',
          );

          fs.writeFileSync(indexPath, html, 'utf-8');

          // Remove external dist/assets directory so dist/index.html is truly 1 single HTML file
          const distAssetsDir = path.resolve(distDir, 'assets');
          if (fs.existsSync(distAssetsDir)) {
            fs.rmSync(distAssetsDir, { recursive: true, force: true });
          }

          // Remove any copied duplicate in dist/ so GitHub Pages deploys strictly 1 single index.html
          const distDuplicate = path.resolve(
            distDir,
            'pt-abc-isometric-single.html',
          );
          if (fs.existsSync(distDuplicate)) {
            fs.rmSync(distDuplicate, { force: true });
          }

          // Write standalone single-HTML copies to root and public/ for direct download & access
          const rootSinglePath = path.resolve(
            __dirname,
            'pt-abc-isometric-single.html',
          );
          fs.writeFileSync(rootSinglePath, html, 'utf-8');

          const publicDir = path.resolve(__dirname, 'public');
          if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
          }
          fs.writeFileSync(
            path.resolve(publicDir, 'pt-abc-isometric-single.html'),
            html,
            'utf-8',
          );
        },
      },
      // Copies src/assets into dist/ if present
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      cssCodeSplit: false,
      assetsInlineLimit: 100_000_000,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
