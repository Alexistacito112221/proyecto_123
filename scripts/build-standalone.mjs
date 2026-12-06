import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'dist-standalone');

await build({
  root: rootDir,
  plugins: [react()],
  base: './',
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'bundle.js',
        assetFileNames: 'bundle.[ext]',
      },
    },
  },
});

const rawHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const cssPath = path.join(outDir, 'bundle.css');
const jsPath = path.join(outDir, 'bundle.js');

const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.readFileSync(jsPath, 'utf8');

// Escapa </script> por seguridad al incrustar JS en HTML
const safeJs = js.replace(/<\/script>/gi, '<\\/script>');

const standaloneHtml = rawHtml
  .replace('</head>', `  <style>\n${css}\n  </style>\n  </head>`)
  .replace(
    /<script\s+type="module"\s+src="\/src\/main\.tsx"><\/script>/,
    `<script>\n${safeJs}\n    </script>`,
  );

const targetPath = path.join(rootDir, 'TheMemoryMachine.html');
fs.writeFileSync(targetPath, standaloneHtml, 'utf8');
fs.rmSync(outDir, { recursive: true, force: true });

console.log(`Archivo autocontenido generado: ${targetPath}`);
