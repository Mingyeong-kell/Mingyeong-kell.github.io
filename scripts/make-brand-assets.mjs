// Regenerates the favicon set and the default social-sharing image (Open Graph)
// from src/data/profile.yaml and src/data/site.yaml.
// Run after changing your name or tagline:   node scripts/make-brand-assets.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as yaml from 'js-yaml';
import sharp from 'sharp';

const profile = yaml.load(readFileSync('src/data/profile.yaml', 'utf8'), { schema: yaml.CORE_SCHEMA });
const site = yaml.load(readFileSync('src/data/site.yaml', 'utf8'), { schema: yaml.CORE_SCHEMA });
const en = (v) => (typeof v === 'string' ? v : v?.en ?? '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const NAVY = '#14284b';
const TEAL = '#2c6e85';
const BG = '#fbfbf9';
const initials = profile.name.en.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// Favicon: monogram on a navy rounded square.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="${NAVY}"/>
  <rect x="12" y="47" width="40" height="3" rx="1.5" fill="${TEAL}"/>
  <text x="32" y="40" text-anchor="middle" font-family="Georgia, 'DejaVu Serif', serif" font-size="27" font-weight="600" fill="#fff" letter-spacing="0.5">${initials}</text>
</svg>`;
writeFileSync('public/favicon.svg', favicon);
await sharp(Buffer.from(favicon)).resize(32, 32).png().toFile('public/favicon-32.png');
await sharp(Buffer.from(favicon.replace('rx="12"', 'rx="0"'))).resize(180, 180).png().toFile('public/apple-touch-icon.png');

// Open Graph image (1200 x 630).
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BG}"/>
  <rect x="0" y="0" width="18" height="630" fill="${NAVY}"/>
  <text x="96" y="150" font-family="Inter, 'DejaVu Sans', sans-serif" font-size="26" font-weight="600" letter-spacing="4" fill="${TEAL}">ACADEMIC WEBSITE</text>
  <text x="96" y="258" font-family="'Noto Serif CJK KR', Georgia, 'DejaVu Serif', serif" font-size="88" font-weight="600" fill="${NAVY}">${esc(profile.name.en)}</text>
  <text x="96" y="318" font-family="'Noto Sans CJK KR', 'Noto Serif CJK KR', sans-serif" font-size="36" fill="#5d6675">${esc(profile.name.ko ?? '')}</text>
  <line x1="96" y1="372" x2="276" y2="372" stroke="${TEAL}" stroke-width="3"/>
  <text x="96" y="432" font-family="Inter, 'DejaVu Sans', sans-serif" font-size="30" fill="#2b3038">${esc(en(profile.position))} · ${esc(en(profile.department))}</text>
  <text x="96" y="476" font-family="Inter, 'DejaVu Sans', sans-serif" font-size="30" fill="#2b3038">${esc(en(profile.university))}${profile.campus ? ', ' + esc(en(profile.campus)) : ''}</text>
  <text x="96" y="556" font-family="'Noto Serif CJK KR', Georgia, serif" font-style="italic" font-size="26" fill="#5d6675">${esc(en(site.tagline))}</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile('public/og-default.png');
console.log('✓ favicon.svg, favicon-32.png, apple-touch-icon.png, og-default.png written to public/');
