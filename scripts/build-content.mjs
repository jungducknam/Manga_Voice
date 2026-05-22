import { build } from 'esbuild';

await build({
  entryPoints: ['src/content/index.ts'],
  outfile: 'dist/assets/content.js',
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2022',
  define: {
    'import.meta.env.DEV': 'false',
  },
  logLevel: 'info',
});
