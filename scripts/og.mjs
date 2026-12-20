import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const background = 'src/assets/hero/code-screen.jpg';

const overlay = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="veil" x1="0" y1="0" x2="1" y2="0.7">
      <stop offset="0" stop-color="#07080c" stop-opacity="0.94"/>
      <stop offset="0.62" stop-color="#07080c" stop-opacity="0.78"/>
      <stop offset="1" stop-color="#07080c" stop-opacity="0.5"/>
    </linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7e9cff"/>
      <stop offset="1" stop-color="#7e9cff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#veil)"/>
  <rect x="80" y="92" width="30" height="4" rx="2" fill="#7e9cff"/>
  <text x="124" y="100" fill="#a9b0c0" font-family="monospace" font-size="19" letter-spacing="4">ETE · RUET · MYSQL 8</text>
  <text x="80" y="280" fill="#f5f6fa" font-family="sans-serif" font-size="94" font-weight="bold" letter-spacing="-4">SQL, without</text>
  <text x="80" y="376" fill="#f5f6fa" font-family="sans-serif" font-size="94" font-weight="bold" letter-spacing="-4">the fog.</text>
  <text x="82" y="444" fill="#b9bfcd" font-family="sans-serif" font-size="25">Short MySQL lessons, worked queries, and practice</text>
  <text x="82" y="478" fill="#b9bfcd" font-family="sans-serif" font-size="25">you can actually finish.</text>
  <rect x="80" y="528" width="250" height="2" fill="url(#rule)"/>
  <text x="80" y="576" fill="#8f97a8" font-family="monospace" font-size="18" letter-spacing="2">sqlruet.github.io</text>
</svg>
`);

await sharp(background)
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .modulate({ brightness: 0.72, saturation: 0.9 })
  .composite([{ input: overlay, blend: 'over' }])
  .png({ quality: 92 })
  .toFile('public/og.png');

console.log('wrote public/og.png');
