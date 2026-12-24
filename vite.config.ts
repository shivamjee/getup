import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { samplePhotos } from './src/dev/photos.ts';

/** Hairline's engine and figures are plain scripts that share globals. This hands them to the app as modules, files untouched. */
const figures = {
  name: 'hairline-figures',
  transform(code: string, id: string) {
    if (id.endsWith('/figures/kernel.js')) return code + '\nexport default HL;';
    if (/\/figures\/[a-z]+\.js$/.test(id)) return `import HL from './kernel.js';\nlet figure;\nconst hairline = f => { figure = f; };\n${code}\nexport default figure;`;
  },
};

/** React's code holds a few raw control and replacement characters. HTML may not, so write them as escapes. They only occur inside strings. */
const escapes = {
  name: 'escape-raw-characters', enforce: 'post' as const,
  generateBundle: { order: 'post' as const, handler(_: unknown, bundle: Record<string, any>) {
    const page = bundle['index.html'];
    page.source = String(page.source).replace(/[\0-\x08\ufffd]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  } },
};

/** Everything lands in one file, app/index.html, because that is what a Claude artifact is. */
export default defineConfig({
  root: 'src',
  build: { outDir: '../app', emptyOutDir: false, target: 'es2023' },
  plugins: [figures, react(), viteSingleFile(), escapes, { name: 'sample-photos', configureServer: s => void s.middlewares.use('/_blob', samplePhotos) }],
});
