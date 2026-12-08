import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = process.cwd();

function copyManifestPlugin() {
  return {
    name: 'copy-extension-manifest',
    closeBundle() {
      copyFileSync(resolve(root, 'manifest.json'), resolve(root, 'dist/manifest.json'));
      copyTesseractAssets();
      copySoundAssets();
    },
  };
}

function copySoundAssets(): void {
  const sourceDir = resolve(root, 'sounds');
  if (!existsSync(sourceDir)) {
    return;
  }

  const outputDir = resolve(root, 'dist/assets/sounds');
  mkdirSync(outputDir, { recursive: true });

  for (const fileName of readdirSync(sourceDir)) {
    if (!/\.(mp3|wav|ogg|webm)$/i.test(fileName)) {
      continue;
    }

    copyFileSync(resolve(sourceDir, fileName), resolve(outputDir, fileName));
  }
}

function copyTesseractAssets(): void {
  const tesseractDir = resolve(root, 'dist/assets/tesseract');
  const tessdataDir = resolve(root, 'dist/assets/tessdata');
  mkdirSync(tesseractDir, { recursive: true });
  mkdirSync(tessdataDir, { recursive: true });

  copyFileSync(
    resolve(root, 'node_modules/tesseract.js/dist/worker.min.js'),
    resolve(tesseractDir, 'worker.min.js'),
  );

  for (const fileName of [
    'tesseract-core.wasm.js',
    'tesseract-core.wasm',
    'tesseract-core-simd.wasm.js',
    'tesseract-core-simd.wasm',
    'tesseract-core-lstm.wasm.js',
    'tesseract-core-lstm.wasm',
    'tesseract-core-simd-lstm.wasm.js',
    'tesseract-core-simd-lstm.wasm',
  ]) {
    copyFileSync(
      resolve(root, `node_modules/tesseract.js-core/${fileName}`),
      resolve(tesseractDir, fileName),
    );
  }

  copyFileSync(
    resolve(root, 'node_modules/@tesseract.js-data/eng/4.0.0/eng.traineddata.gz'),
    resolve(tessdataDir, 'eng.traineddata.gz'),
  );
  copyFileSync(
    resolve(root, 'node_modules/@tesseract.js-data/kor/4.0.0/kor.traineddata.gz'),
    resolve(tessdataDir, 'kor.traineddata.gz'),
  );
}

export default defineConfig({
  plugins: [react(), copyManifestPlugin()],
  build: {
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(root, 'popup.html'),
        options: resolve(root, 'options.html'),
        offscreen: resolve(root, 'offscreen.html'),
        serviceWorker: resolve(root, 'src/background/serviceWorker.ts'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
