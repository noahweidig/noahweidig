// Regenerates icons/*.svg in the noahweidig.com style: Bricolage outlines,
// site icons, 1px outlines, Lucide glyphs (scripts/lucide-icons.json, ISC).
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '../icons');
const L = require('./lucide-icons.json');
const B = require('./brand-icons.json'); // icons as used on noahweidig.com (+ Substack)
const T = require('./text-paths.json'); // see text-paths.py
const field = require('./field'); // hero swirl

const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const STYLE = `<style>:root{--ink:#37352f;--dim:#5f5e5a;--line:#d3d2ce;--accent:#1e68cc;--accent-ink:#1e68cc;--g1:#1e68cc;--g2:#0f766e;--btn:#000;--btn-ink:#fff}`
  + `@media(prefers-color-scheme:dark){:root{--ink:#ececec;--dim:#a3a3a3;--line:#3a3a3a;--accent-ink:#86b8f3;--g1:#4aa3ff;--g2:#2dd4bf;--btn:#fff;--btn-ink:#000}}`
  + `.m{font-family:${MONO}}</style>`;

const f = (n) => +n.toFixed(2);

function svg(w, h, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${h}" viewBox="0 0 ${f(w)} ${h}" role="img" aria-label="${label}"><title>${label}</title>${STYLE}${body}</svg>\n`;
}

/** Lucide glyph at (x,y), `size` px, stroke `sw` px wide on screen. */
function glyph(name, x, y, size, color, sw = 1.75) {
  const k = size / 24;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" fill="none" stroke="${color}" stroke-width="${f(sw / k)}" stroke-linecap="round" stroke-linejoin="round">${L[name]}</g>`;
}

/** Brand icon in a `size` px square at (x,y). */
const brand = (name, x, y, size, color) =>
  `<svg x="${f(x)}" y="${f(y)}" width="${size}" height="${size}" viewBox="${B[name].box}" color="${color}">${B[name].body}</svg>`;

/** Outlined text with its baseline start at (x,y). */
const text = (key, x, y, fill) => `<path transform="translate(${f(x)} ${y})" fill="${fill}" d="${T[key].d}"/>`;

const ring = (d) => `<circle cx="${d / 2}" cy="${d / 2}" r="${d / 2 - 0.5}" fill="none" stroke="var(--accent)" stroke-opacity=".5"/>`;

function write(file, content) {
  fs.writeFileSync(path.join(OUT, file), content);
}

// Heading tiles: outlined circle, blue glyph.
const headings = {
  user: 'h-user', microscope: 'h-microscope', flame: 'h-flame', map: 'h-map',
  wrench: 'h-wrench', 'chart-column': 'h-chart', handshake: 'h-handshake',
};
for (const [icon, file] of Object.entries(headings)) {
  write(`${file}.svg`, svg(28, 28, '', ring(28) + glyph(icon, 7, 7, 14, 'var(--accent-ink)', 1.5)));
}

// Social tiles: same circles and glyphs as the site.
const socials = {
  't-email': ['mail', 'Email'], 't-linkedin': ['linkedin', 'LinkedIn'], 't-github': ['github', 'GitHub'],
  't-scholar': ['scholar', 'Google Scholar'], 't-orcid': ['orcid', 'ORCID'],
  't-researchgate': ['researchgate', 'ResearchGate'], 't-substack': ['substack', 'Substack'],
};
for (const [file, [icon, label]] of Object.entries(socials)) {
  write(`${file}.svg`, svg(44, 44, label,
    `<circle cx="22" cy="22" r="21.5" fill="none" stroke="var(--line)"/>`
    + (icon === 'substack' ? brand(icon, 13, 13, 18, 'var(--ink)') : brand(icon, 12, 12, 20, 'var(--ink)'))));
}

// Buttons: primary is solid black/white, the rest are outlined pills.
const buttons = [
  ['btn-meet', 'Meet with me', 'calendar', 'meet', true],
  ['btn-coffee', 'Buy me a coffee', 'coffee', 'coffee', false],
  ['btn-site', 'Case studies, maps, publications', 'globe', 'site', false],
];
for (const [file, label, icon, key, primary] of buttons) {
  const w = 18 + 16 + 8 + T[key].w + 20;
  const fg = primary ? 'var(--btn-ink)' : 'var(--ink)';
  const pill = primary
    ? `<rect width="${f(w)}" height="40" rx="20" fill="var(--btn)"/>`
    : `<rect x=".5" y=".5" width="${f(w - 1)}" height="39" rx="19.5" fill="none" stroke="var(--line)"/>`;
  write(`${file}.svg`, svg(w, 40, label, pill + glyph(icon, 18, 12, 16, fg, 1.75) + text(key, 42, 25, fg)));
}

// Wordmark: site favicon globe + two-tone name.
write('logo.svg', svg(158, 44, 'noahweidig.com',
  brand('globe', 1, 8, 28, 'var(--accent-ink)')
  + text('first', 38, 29, 'var(--ink)')
  + text('last', 38 + T.first.w + 5, 29, 'var(--accent-ink)')));

// Tech chips: outlined mono-caps tag with a Lucide category glyph.
const chips = {
  'c-r': ['R', 'code-xml'], 'c-python': ['Python', 'code-xml'], 'c-javascript': ['JavaScript', 'code-xml'],
  'c-bash': ['Bash', 'code-xml'], 'c-html5': ['HTML5', 'code-xml'], 'c-css': ['CSS', 'code-xml'],
  'c-latex': ['LaTeX', 'code-xml'], 'c-markdown': ['Markdown', 'code-xml'],
  'c-earth-engine': ['Earth Engine', 'globe'], 'c-arcgis': ['ArcGIS', 'globe'], 'c-gdal': ['GDAL', 'globe'],
  'c-openstreetmap': ['OpenStreetMap', 'globe'], 'c-mapbox': ['Mapbox', 'globe'],
  'c-maplibre': ['MapLibre', 'globe'], 'c-leaflet': ['Leaflet', 'globe'],
  'c-rstudio': ['RStudio', 'database'], 'c-tidyverse': ['Tidyverse', 'database'],
  'c-geopandas': ['GeoPandas', 'database'], 'c-numpy': ['NumPy', 'database'],
  'c-jupyter': ['Jupyter', 'database'], 'c-quarto': ['Quarto', 'database'],
  'c-github-actions': ['GitHub Actions', 'database'], 'c-git': ['Git', 'database'],
};
const CH = 7.26;
for (const [file, [label, icon]] of Object.entries(chips)) {
  const tw = label.length * CH;
  const w = 10 + 12 + 6 + tw + 10;
  write(`${file}.svg`, svg(w, 28, label,
    `<rect x=".5" y=".5" width="${f(w - 1)}" height="27" rx="4" fill="none" stroke="var(--line)"/>`
    + glyph(icon, 10, 8, 12, 'var(--accent-ink)', 1.5)
    + `<text class="m" x="28" y="18" font-size="11" font-weight="500" letter-spacing=".66" fill="var(--dim)" textLength="${f(tw)}" lengthAdjust="spacing">${label.toUpperCase()}</text>`));
}

// Hero: the site's headline, gradient word and lede.
const W = 900, H = 420, cx = W / 2;
const DY = (H - 330) / 2; // headline stays centred
// Field colours from the site's --c-field-* tokens.
const LIGHT = ['#1e68cc', '#3b8ae0', '#0f766e', '#6d4fd6', '#1e68cc', '#5b9bd8'];
const DARK = ['#1e68cc', '#4aa3ff', '#2dd4bf', '#8b7cf6', '#1e68cc', '#86b8f3'];
const css = (c) => c.map((v, i) => `.f${i + 1}{stroke:${v}}`).join('');
const fieldStyle = `<style>${css(LIGHT)}.mesh{stroke:rgb(40 70 120/.11)}`
  + `@media(prefers-color-scheme:dark){${css(DARK)}.mesh{stroke:rgb(140 170 210/.11)}}`
  + `.t{animation:flow linear infinite}@keyframes flow{to{stroke-dashoffset:-100}}`
  + `@media(prefers-reduced-motion:reduce){.t{animation:none}}</style>`;
const x0 = cx - (T.hero2a.w + T.hero2b.w + T.hero2c.w) / 2;
const gx = x0 + T.hero2a.w;
write('hero.svg', svg(W, H, 'Spatial analysis. Real insights.',
  `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${T.hero2b.w}" y2="0">`
  + `<stop offset="0" style="stop-color:var(--g1)"/><stop offset="1" style="stop-color:var(--g2)"/></linearGradient>`
  // Fades the field behind the copy.
  + `<radialGradient id="r" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${cx} ${H / 2}) scale(390 190)">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff"/></radialGradient>`
  + `<mask id="m"><rect width="${W}" height="${H}" fill="url(#r)"/></mask>`
  // Soft edges, so the swirl doesn't stop on a hard line.
  + ['0 0 0 1', '0 0 1 0'].map((v, i) => {
    const [x1, y1, x2, y2] = v.split(' ');
    const e = i ? 0.1 : 0.24;
    return `<linearGradient id="e${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`
      + [[0, 0], [e / 2, 0.3], [e, 1], [1 - e, 1], [1 - e / 2, 0.3], [1, 0]]
        .map(([o, a]) => `<stop offset="${f(o)}" stop-color="#fff" stop-opacity="${a}"/>`).join('')
      + `</linearGradient><mask id="k${i}"><rect width="${W}" height="${H}" fill="url(#e${i})"/></mask>`;
  }).join('') + `</defs>`
  + fieldStyle
  + `<g mask="url(#k0)"><g mask="url(#k1)"><g mask="url(#m)" fill="none" stroke-width="1.2">${field(W, H)}</g></g></g>`
  + `<g transform="translate(0 ${DY})">`
  + text('hero1', cx - T.hero1.w / 2, 110, 'var(--ink)')
  + text('hero2a', x0, 206, 'var(--ink)')
  + text('hero2b', gx, 206, 'url(#g)')
  + text('hero2c', gx + T.hero2b.w, 206, 'var(--ink)')
  + text('lede1', cx - T.lede1.w / 2, 270, 'var(--dim)')
  + text('lede2', cx - T.lede2.w / 2, 300, 'var(--dim)')
  + '</g>'));

console.log('Wrote icons to', path.relative(process.cwd(), OUT));
