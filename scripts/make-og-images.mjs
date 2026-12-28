// Renders the social-share images (public/og/*.png, 1200×630), the logo pictures shown on
// /brand (public/images/*) and the app icons (favicon-32, apple-touch-icon, icon-192/512,
// logo) with a local headless Chrome or Edge. Run by hand after changing the brand or the page headlines:
//
//   node scripts/make-og-images.mjs                 every image and icon
//   node scripts/make-og-images.mjs og/north-star   only the named ones
//   node scripts/make-og-images.mjs images/         only one folder
//   node scripts/make-og-images.mjs poster 2400 1254 1.55 out.png   North Star picture at any size
//
// The images carry no version numbers on purpose, so they never go stale.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'public');
const asset = (p) => pathToFileURL(resolve(root, p)).href;
const font = (family, weight) =>
  asset(`node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`);

const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('No Chrome/Edge found. Set CHROME_PATH.');

const base = `
  @font-face { font-family: Sora; font-weight: 600; src: url(${font('sora', 600)}); }
  @font-face { font-family: Sora; font-weight: 700; src: url(${font('sora', 700)}); }
  @font-face { font-family: Manrope; font-weight: 500; src: url(${font('manrope', 500)}); }
  @font-face { font-family: Manrope; font-weight: 700; src: url(${font('manrope', 700)}); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; height: 100%; overflow: hidden; }
  body { font-family: Manrope, sans-serif; -webkit-font-smoothing: antialiased; }
`;

/** The real logo, read from the component so the pictures and the site can never drift apart. */
const brandSource = readFileSync(resolve(root, 'src/components/system/BrandMark.tsx'), 'utf8');
const brandPath = (name) =>
  [...brandSource.match(new RegExp(`const ${name} =([\\s\\S]*?);`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).join('');
const HOUSE = brandPath('HOUSE');
const LETTERS = brandPath('LETTERS');
/** The house alone (26×26 units). */
const house = (color, size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 26 26" overflow="visible" fill="${color}"><path d="${HOUSE}" stroke="${color}" stroke-width=".5"/></svg>`;
/** The house and the name (186×26 units). */
const wordmark = (color, scale, title = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${186 * scale}" height="${26 * scale}" viewBox="0 0 186 26" fill="${color}">${title && `<title>${title}</title>`}<path d="${HOUSE}"${scale > 1 ? ` stroke="${color}" stroke-width=".5"` : ''}/><path d="${LETTERS}"/></svg>`;

/** The footer's logo file: the same squares and the same dense-screen touch-up as BrandMark. */
const siteLogo = wordmark('#21241f', 10, 'LocalHouseLLM logo').replace(
  ' stroke="#21241f" stroke-width=".5"/>',
  ' class="h"/><style>.h{stroke:#21241f;stroke-width:0}@media(min-resolution:1.5dppx){.h{stroke-width:.5}}</style>',
);

const brandRow = (color) => `<div style="display:flex">${wordmark(color, 2)}</div>`;

/** The Anvira mark on its cobalt, taken from the component so the two never drift apart. */
const anviraSquares = () => {
  const source = readFileSync(resolve(root, 'src/components/anvira/AnviraMark.tsx'), 'utf8');
  const relit = Object.fromEntries([...source.matchAll(/'(#\w{6})': '(#\w{6})'/g)].map((m) => [m[1], m[2]]));
  const cells = [...source.matchAll(/\[([\d.]+), (\d), '(#\w{6})'\]/g)];
  return `<svg viewBox="0 0 209 119" style="position:absolute;right:64px;top:92px;width:500px">${cells
    .map(([, x, y, c]) => `<rect x="${x * 20}" y="${y * 20}" width="19" height="19" rx="3.6" fill="${relit[c] ?? c}"/>`)
    .join('')}</svg>`;
};

const pages = {
  'og/default': `
    <body style="background:#f4f0ea;color:#1f1d1a;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between">
      ${brandRow('#1f1d1a')}
      <div>
        <h1 style="font-family:Sora;font-weight:600;font-size:76px;line-height:1.04;letter-spacing:-.035em;max-width:900px">Local-first AI that belongs to you.</h1>
        <p style="margin-top:26px;font-size:28px;color:#5d5850;max-width:880px;line-height:1.4">AI apps and infrastructure that run on your own PC.</p>
      </div>
      <div style="display:flex;align-items:center;gap:18px;font-size:22px;font-weight:700;color:#3d3a35">
        <img src="${asset('src/assets/anvira-notes/icon-anvira-notes.webp')}" width="52" height="52" style="border-radius:14px">Anvira Notes
        <img src="${asset('src/assets/anvira/icon-anvira.svg')}" width="52" height="52" style="border-radius:14px;margin-left:18px">Anvira
        <span style="margin-left:auto;color:#5f7552">localhousellm.com</span>
      </div>
    </body>`,

  'og/anvira-notes': `
    <body style="background:#fffdf9;color:#16131f;position:relative">
      <div style="position:absolute;width:520px;height:520px;border-radius:50%;left:-140px;top:-160px;background:#c9b8ff;filter:blur(90px);opacity:.7"></div>
      <div style="position:absolute;width:460px;height:460px;border-radius:50%;right:-120px;bottom:-200px;background:#ffc4dd;filter:blur(90px);opacity:.8"></div>
      <div style="position:absolute;inset:0;padding:66px 72px;display:flex;flex-direction:column">
        <div style="display:flex;align-items:center;gap:18px">
          <img src="${asset('src/assets/anvira-notes/icon-anvira-notes.webp')}" width="72" height="72" style="border-radius:20px;box-shadow:0 16px 30px -14px rgba(124,92,255,.7)">
          <span style="font-family:Sora;font-weight:700;font-size:36px;letter-spacing:-.02em">Anvira Notes</span>
        </div>
        <h1 style="margin-top:44px;font-family:Sora;font-weight:700;font-size:84px;line-height:1;letter-spacing:-.05em">
          Write it <span style="background:#ffc21a;padding:0 10px;border-radius:12px">once.</span><br>
          Learn it <span style="background:#7c5cff;color:#fff;padding:0 10px;border-radius:12px">for good.</span>
        </h1>
        <p style="margin-top:34px;font-size:28px;font-weight:500;color:#4b4759;max-width:980px;line-height:1.35">Free notes &amp; study app for Windows — flashcards, graded mock exams and study groups, with private AI on your PC.</p>
        <div style="margin-top:auto;display:flex;gap:10px;font-size:19px;font-weight:700">
          <span style="padding:9px 18px;border-radius:99px;background:#efeaff;color:#5a3ee6">Notion-style pages</span>
          <span style="padding:9px 18px;border-radius:99px;background:#e2f7ea;color:#0d8550">Mock exams &amp; grades</span>
          <span style="padding:9px 18px;border-radius:99px;background:#ffe6f1;color:#d02f76">FSRS flashcards</span>
          <span style="padding:9px 18px;border-radius:99px;background:#e4f0ff;color:#0f69d4">Google Docs &amp; Notion sync</span>
        </div>
      </div>
    </body>`,

  'og/anvira': `
    <style>@font-face{font-family:ArchivoNS;src:url(${asset('src/assets/fonts/north-star/archivo-latin-wdth-normal.woff2')});font-weight:100 900;font-stretch:62% 125%}</style>
    <body style="background:#3646ee;color:#fff;position:relative;font-family:ArchivoNS">
      ${anviraSquares()}
      <div style="position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column">
        <span style="font-weight:640;font-size:34px;letter-spacing:-.02em">Anvira</span>
        <h1 style="margin-top:auto;font-weight:640;font-stretch:108%;font-size:124px;line-height:.92;letter-spacing:-.05em">Put your PC<br>to work.</h1>
        <p style="margin-top:28px;font-size:27px;line-height:1.35;color:#e6e9ff">The free AI agent for Windows that runs on your own PC.</p>
        <p style="margin-top:40px;font-size:20px;color:#d3d9ff">by LocalHouseLLM, localhousellm.com</p>
      </div>
    </body>`,

  'og/releases': `
    <body style="background:#f4f0ea;color:#1f1d1a;padding:72px 80px;display:flex;flex-direction:column">
      ${brandRow('#1f1d1a')}
      <h1 style="margin-top:58px;font-family:Sora;font-weight:600;font-size:96px;line-height:1;letter-spacing:-.045em">Release notes</h1>
      <p style="margin-top:24px;font-size:30px;color:#5d5850">Everything new in every version, newest first.</p>
      <div style="margin-top:auto;display:flex;gap:16px">
        ${[
          ['src/assets/anvira-notes/icon-anvira-notes.webp', 'Anvira Notes'],
          ['src/assets/anvira/icon-anvira.svg', 'Anvira'],
        ]
          .map(
            ([icon, name]) =>
              `<div style="display:flex;align-items:center;gap:14px;padding:14px 22px 14px 14px;border-radius:20px;background:#fbf9f5;border:1px solid #e3ddd3;font-size:24px;font-weight:700"><img src="${asset(icon)}" width="48" height="48" style="border-radius:13px">${name}</div>`,
          )
          .join('')}
        <div style="display:flex;align-items:center;gap:14px;padding:14px 22px 14px 14px;border-radius:20px;background:#fbf9f5;border:1px solid #e3ddd3;font-size:24px;font-weight:700"><span style="display:grid;place-items:center;width:48px;height:48px;border-radius:13px;background:#1f1d1a;color:#f4f0ea;font-family:Sora;font-size:22px">R</span>Anvira Runtime</div>
      </div>
    </body>`,
};

// Same light as src/components/northstar/SignalField.tsx, in its settled state.
const archivo = `<style>@font-face { font-family: Archivo; font-weight: 100 900; font-stretch: 62% 125%; src: url(${asset('src/assets/fonts/north-star/archivo-latin-wdth-normal.woff2')}); }</style>`;
const northStarLight = (w, h, cell = 7, dot = 4) => `<canvas id="c" width="${w}" height="${h}" style="position:absolute;inset:0"></canvas>
      <script>
        const B=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
        const s=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
        const L=(x,y)=>{const u=x+.16*Math.sin(y*3.1+.6)+.06*Math.sin(y*8.3+x*2.2);const f=Math.pow(.5+.5*Math.sin(u*13.5+Math.sin(y*2.4)*1.3),2.6)*.75+Math.pow(.5+.5*Math.sin(u*29-y*2.1),5)*.4;return Math.min(1,f*s(.3,.92,x+(.5-y)*.42)*(1-s(.42,.86,y))*1.15)};
        const g=document.getElementById('c').getContext('2d');
        for(let r=0;r<${Math.ceil(h / cell)};r++)for(let c=0;c<${Math.ceil(w / cell)};c++){const x=c/${Math.ceil(w / cell)},y=r/${Math.ceil(h / cell)},v=L(x,y);if(v<=(B[(r%8)*8+c%8]+.5)/64)continue;const d=L(x+.012,y)-L(x-.012,y);g.fillStyle=v>.62?'#fff':d>.05?'rgba(130,196,255,.8)':d<-.05?'rgba(255,112,64,.78)':'rgba(206,222,245,.6)';g.fillRect(c*${cell},r*${cell},${dot},${dot})}
      </script>`;
pages['og/north-star'] = `
    <body style="background:#000;color:#f4f6fa;position:relative;font-family:Archivo">
      ${archivo}
      ${northStarLight(1200, 630)}
      <div style="position:absolute;inset:0;padding:60px 64px;display:flex;flex-direction:column">
        <div style="display:flex;align-items:center;gap:20px;font-size:32px;font-weight:580;font-stretch:116%;letter-spacing:-.01em">
          <img src="${asset('public/north-star-mark.svg')}" width="68" height="68">The North Star Project
        </div>
        <h1 style="margin-top:auto;font-size:84px;font-weight:560;font-stretch:122%;line-height:.99;letter-spacing:-.045em;max-width:1000px">Extract every bit of intelligence we can possibly get.</h1>
        <p style="margin-top:30px;font-size:25px;color:#a9b2c0">Long-term AI research by LocalHouseLLM</p>
      </div>
    </body>`;

/** Pictures with plain names at addresses that never change, so image search can find and keep them. */
const centred = (background, inner) =>
  `<body style="background:${background};display:grid;place-items:center">${inner}</body>`;
const star = (size) => `<img src="${asset('public/north-star-mark.svg')}" width="${size}" height="${size}">`;
/** The North Star light with its name, drawn fresh at any size; k scales the name and logo. */
const northStarPoster = (w, h, k) => {
  const dot = Math.round((w / 1600) * 4);
  return `<body style="background:#000;color:#fff;position:relative">${archivo}${northStarLight(w, h, Math.round(dot * 1.75), dot)}
      <div style="position:absolute;left:${84 * k}px;bottom:${76 * k}px;display:flex;align-items:center;gap:${30 * k}px;font:580 ${60 * k}px Archivo;font-stretch:116%;letter-spacing:-.02em">${star(118 * k)}The North Star Project</div></body>`;
};
const pictures = {
  'images/localhousellm-logo': [1200, 1200, centred('#f4f0ea', house('#000', 26 * 33))],
  'images/localhousellm-logo-with-name': [1600, 640, centred('#f4f0ea', wordmark('#000', 7))],
  'images/localhousellm-logo-with-name-white': [1600, 640, centred('#000', wordmark('#fff', 7))],
  'images/north-star-project-logo': [1200, 1200, centred('#000', star(860))],
  'images/north-star-project-logo-with-name': [
    1600,
    640,
    centred(
      '#000',
      `${archivo}<div style="display:flex;align-items:center;gap:52px;color:#fff;font:580 92px Archivo;font-stretch:116%;letter-spacing:-.02em">${star(210)}The North Star Project</div>`,
    ),
  ],
  'images/north-star-project': [3840, 2160, northStarPoster(3840, 2160, 2.4)],
  'images/anvira-logo': [1200, 1200, centred('#f4f7ff', `<img src="${asset('src/assets/anvira/icon-anvira.svg')}" width="1200" height="1200">`)],
};

const icon = (size, radius) => `
  <body style="background:transparent">
    <div style="width:${size}px;height:${size}px;border-radius:${radius}px;background:#f4f0ea;display:grid;place-items:center">
      ${house('#000', Math.round(size * 0.72))}
    </div>
  </body>`;

const icons = {
  'favicon-32': [32, icon(32, 7)],
  'apple-touch-icon': [180, icon(180, 0)],
  'icon-192': [192, icon(192, 0)],
  'icon-512': [512, icon(512, 0)],
  logo: [512, icon(512, 0)],
};

const work = mkdtempSync(join(tmpdir(), 'lh-og-'));
const shoot = (name, html, w, h) => {
  const file = join(work, `${name.replace(/[\\/:]/g, '_')}.html`);
  writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${base}</style></head>${html}</html>`);
  const target = resolve(out, `${name}.png`);
  mkdirSync(dirname(target), { recursive: true });
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    '--virtual-time-budget=3000',
    `--window-size=${w},${h}`,
    `--screenshot=${target}`,
    pathToFileURL(file).href,
  ]);
  console.log(`  ${name}.png  ${w}×${h}`);
};

try {
  const only = process.argv.slice(2);
  if (only[0] === 'poster') {
    const [, w, h, k, target] = only;
    shoot(resolve(target).replace(/\.png$/, ''), northStarPoster(+w, +h, +k), +w, +h);
    rmSync(work, { recursive: true, force: true });
    process.exit(0);
  }
  const wanted = ([name]) => !only.length || only.some((o) => name === o || (o.endsWith('/') && name.startsWith(o)));
  if (wanted(['images/localhousellm-logo'])) {
    mkdirSync(resolve(out, 'images'), { recursive: true });
    writeFileSync(resolve(out, 'images/localhousellm-logo.svg'), siteLogo + '\n');
    copyFileSync(resolve(root, 'src/assets/anvira-notes/icon-anvira-notes.webp'), resolve(out, 'images/anvira-notes-logo.webp'));
  }
  for (const [name, html] of Object.entries(pages).filter(wanted)) shoot(name, html, 1200, 630);
  for (const [name, [w, h, html]] of Object.entries(pictures).filter(wanted)) shoot(name, html, w, h);
  for (const [name, [size, html]] of Object.entries(icons).filter(wanted)) shoot(name, html, size, size);
} finally {
  rmSync(work, { recursive: true, force: true });
}
