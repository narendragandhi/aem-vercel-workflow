// Produce a single-file fallback that works without a network, server or Author.
import { build } from 'vite';
import { writeFile } from 'node:fs/promises';
import react from '@vitejs/plugin-react';
const entry = 'rehearsal-entry.jsx';
const output = await build({
  configFile: false,
  plugins: [
    react(),
    {
      name: 'rehearsal-entry',
      resolveId: (id) => (id === entry ? process.cwd() + '/' + entry : null),
      load: (id) =>
        id.endsWith('/' + entry)
          ? `
      import {createRoot} from 'react-dom/client';
      import Rehearsal from './src/rockstar/Rehearsal';
      createRoot(document.getElementById('root')).render(<Rehearsal />);
    `
          : null,
    },
  ],
  build: {
    write: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: entry,
      output: { format: 'iife', inlineDynamicImports: true },
    },
  },
});
const js = output.output.find((f) => f.type === 'chunk').code;
const css = output.output.find((f) => f.fileName.endsWith('.css')).source;
await writeFile(
  '../rockstar/rehearsal.html',
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AEMFlow • Campaign approval</title><style>
*{box-sizing:border-box}body{margin:0}button{font:inherit;cursor:pointer;border-radius:8px}
${css}</style><div id="root"></div><script>${js.replace(/<\/script/gi, '<\\/script')}</script></html>`,
);
