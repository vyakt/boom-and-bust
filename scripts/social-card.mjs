import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { createRequire } from 'node:module';

const { resolve } = createRequire(import.meta.url);
for (const [font, weight, alias] of [
  ['playfair-display', 900, 'Display'],
  ['source-serif-4', 700, 'SerifText'],
]) {
  const file = resolve(`@fontsource/${font}/files/${font}-latin-${weight}-normal.woff`);
  if (!GlobalFonts.registerFromPath(file, alias)) throw Error('Missing font ' + font);
}

// A banknote-style rosette keeps the artwork independent of market data.
function seal(ctx, label) {
  ctx.save();
  ctx.translate(947, 322);
  ctx.strokeStyle = '#8a2e2e';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 60; i++) {
    ctx.rotate(Math.PI / 30);
    ctx.beginPath();
    ctx.ellipse(0, 138, 41, 49, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  for (const r of [88, 83, 191, 195]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a2e2e';
  ctx.textAlign = 'center';
  ctx.font = '900 49px Display';
  ctx.fillText(label, 0, 15, 138);
  ctx.restore();
}

export function socialCard(page, years) {
  const ctx = createCanvas(1200, 630).getContext('2d');
  ctx.fillStyle = '#f5edda';
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = '#8a2e2e';
  ctx.font = '900 43px Display';
  ctx.fillText('Boom & Bust', 60, 78);
  ctx.font = 'bold 25px SerifText';
  ctx.textAlign = 'right';
  ctx.fillText('By ' + page.author.name, 1140, 74);
  ctx.textAlign = 'left';
  for (const y of [101, 106, 533, 538]) ctx.fillRect(60, y, 1080, 1.5);
  const year = page.name.match(/\b\d{4}s?\b/)?.[0] ?? page.url.match(/-(\d{4}s?)\//)?.[1];
  seal(ctx, year ?? 'B&B');
  ctx.fillStyle = '#201b16';
  for (let size = 76; size >= 38; size -= 2) {
    ctx.font = `900 ${size}px Display`;
    const lines = [''];
    for (const word of page.name.split(' ')) {
      const candidate = (lines.at(-1) + ' ' + word).trim();
      if (ctx.measureText(candidate).width <= 655) lines[lines.length - 1] = candidate;
      else lines.push(word);
    }
    const leading = size * 1.15;
    if (leading * lines.length > 374 || lines.some(l => !l || ctx.measureText(l).width > 655)) continue;
    lines.forEach((line, i) => ctx.fillText(line, 60, 320 + size * .32 + (i - (lines.length - 1) / 2) * leading));
    ctx.font = 'bold 26px SerifText';
    ctx.fillText(years ? 'Financial history   /   ' + years : 'A visual history of financial crises', 60, 588);
    ctx.textAlign = 'right';
    ctx.fillText('pratyaksha.in/boom-and-bust', 1140, 588);
    return ctx.canvas.toBuffer('image/png');
  }
  throw Error('Preview title too long: ' + page.name);
}
