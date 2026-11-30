/* ==========================================================================
   WaterTrack Figma generator · build script
   Usage: node figma-plugin/build.mjs
   - bundles the plugin source into figma-plugin/code.js
   - writes the browser preview to docs/figma-preview/
   - exports one SVG per screen for drag-and-drop fallback
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const srcDir = path.join(root, 'figma-plugin', 'src');
const pluginDir = path.join(root, 'figma-plugin');
const previewDir = path.join(root, 'docs', 'figma-preview');
const framesDir = path.join(previewDir, 'frames');

const order = [
  'core.js',
  'blocks.js',
  'shells.js',
  'screens-public.js',
  'screens-resident-a.js',
  'screens-resident-b.js',
  'screens-bhw.js',
  'screens-shared.js',
  'screens-admin.js',
  'render.js',
  'main.js',
];

const previewOrder = order.filter((file) => file !== 'main.js');

const read = (file) => fs.readFileSync(path.join(srcDir, file), 'utf8');

const bundle = order.map(read).join('\n\n');
fs.writeFileSync(path.join(pluginDir, 'code.js'), bundle, 'utf8');

delete globalThis.WT;
previewOrder.forEach((file) => {
  const code = read(file);
  vm.runInThisContext(code, { filename: path.join(srcDir, file) });
});

const WT = globalThis.WT;
if (!WT || !Array.isArray(WT.screens)) {
  throw new Error('WaterTrack design data did not load.');
}

fs.mkdirSync(previewDir, { recursive: true });
fs.mkdirSync(framesDir, { recursive: true });

const frames = [];
for (const screen of WT.screens) {
  const svg = screen.render();
  fs.writeFileSync(path.join(framesDir, `${screen.id}.svg`), svg, 'utf8');
  const shell = WT.lastShell || {};
  frames.push({
    id: screen.id,
    role: screen.role,
    title: screen.title,
    device: screen.device,
    width: screen.device === 'mobile' ? 390 : 1440,
    height: screen.device === 'mobile' ? 844 : 900,
    contentHeight: shell.contentHeight == null ? null : Math.round(shell.contentHeight),
    visibleHeight: shell.maxHeight == null ? null : shell.maxHeight,
    overflow: shell.contentHeight == null || shell.maxHeight == null
      ? 0
      : Math.max(0, Math.round(shell.contentHeight - shell.maxHeight)),
  });
}

fs.writeFileSync(
  path.join(previewDir, 'frames.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      meta: WT.meta,
      screens: frames,
    },
    null,
    2
  ),
  'utf8'
);

const previewHtml = WT.renderPreviewHtml();
fs.writeFileSync(path.join(previewDir, 'index.html'), previewHtml, 'utf8');

const bundleKb = (Buffer.byteLength(bundle, 'utf8') / 1024).toFixed(1);
const previewKb = (Buffer.byteLength(previewHtml, 'utf8') / 1024).toFixed(1);
console.log(`Bundled figma-plugin/code.js · ${bundleKb} kB`);
console.log(`Preview docs/figma-preview/index.html · ${previewKb} kB`);
console.log(`Exported ${frames.length} SVG frames to docs/figma-preview/frames/`);

const overflows = frames.filter((frame) => frame.overflow > 0);
if (overflows.length) {
  console.warn(`\n${overflows.length} screen(s) exceed the visible content area:`);
  overflows.forEach((frame) => {
    console.warn(
      `  - ${frame.id} (${frame.device}): ${frame.contentHeight}px content / ${frame.visibleHeight}px visible (+${frame.overflow}px)`
    );
  });
} else {
  console.log('All screen content fits the visible frame area.');
}
