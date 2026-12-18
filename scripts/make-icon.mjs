// Draws icons/icon.svg from Tiki. Make the PNGs with: pip install cairosvg, then cairosvg icons/icon.svg -W 180 -H 180 -o icons/icon-180.png (and 192, 512).
import { tiki } from '../js/mascot.js';
import { writeFileSync } from 'fs';
const inner = tiki('happy', null, 380).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const vb = tiki('happy', null, 380).match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16b3c7"/><stop offset="1" stop-color="#0b7fab"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<path d="M0 420 q64 -30 128 0 t128 0 t128 0 t128 0 V512 H0z" fill="#ffffff" opacity=".25"/>
<svg x="66" y="56" width="380" height="380" viewBox="${vb.join(' ')}">${inner}</svg></svg>`;
writeFileSync(new URL('../icons/icon.svg', import.meta.url), svg);
