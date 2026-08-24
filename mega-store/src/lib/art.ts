/**
 * Ilustrações de produto geradas por código (SVG) — assets 100% próprios,
 * sem dependência de bancos de imagem e sem risco de licença.
 * Cada arte é memoizada e devolvida como data URI, então não há request de rede.
 */

export type ArtKind =
  | 'phone' | 'tablet' | 'laptop' | 'desktop' | 'monitor' | 'keyboard' | 'mouse'
  | 'headphone' | 'earbuds' | 'speaker' | 'watch' | 'tv' | 'console' | 'controller'
  | 'camera' | 'drone' | 'sneaker' | 'jacket' | 'tshirt' | 'bag' | 'perfume'
  | 'skincare' | 'chair' | 'sofa' | 'lamp' | 'cookware' | 'fridge' | 'washer'
  | 'vacuum' | 'ereader' | 'toy' | 'coffee' | 'supplement' | 'helmet' | 'box';

type Palette = { a: string; b: string; c: string };

const PALETTES: Record<string, Palette> = {
  graphite: { a: '#3f3f52', b: '#22222e', c: '#8b8ba3' },
  titanium: { a: '#6b6b7d', b: '#3b3b48', c: '#c9c9d6' },
  violet: { a: '#7c3aed', b: '#4c1d95', c: '#c4b5fd' },
  silver: { a: '#9ca3af', b: '#4b5563', c: '#e5e7eb' },
  white: { a: '#e5e7eb', b: '#9ca3af', c: '#ffffff' },
  blue: { a: '#3b82f6', b: '#1e40af', c: '#93c5fd' },
  gold: { a: '#d4a24a', b: '#8a6520', c: '#f5d99b' },
  rose: { a: '#f472b6', b: '#9d174d', c: '#fbcfe8' },
  green: { a: '#22c55e', b: '#15803d', c: '#86efac' },
  red: { a: '#ef4444', b: '#991b1b', c: '#fca5a5' },
  cream: { a: '#d6cfc2', b: '#8b8378', c: '#f2ede4' },
  black: { a: '#27272f', b: '#101016', c: '#6b6b7a' },
};

export const PALETTE_NAMES = Object.keys(PALETTES);

const pal = (name?: string): Palette => PALETTES[name ?? 'graphite'] ?? PALETTES.graphite;

/* ---------- helpers -------------------------------------------------- */
const shadow = `<ellipse cx="100" cy="176" rx="52" ry="7" fill="#000" opacity=".38"/>`;
const screen = (x: number, y: number, w: number, h: number, r: number, p: Palette) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#scr)"/>
   <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${p.c}" stroke-opacity=".22"/>`;

/* ---------- desenhos -------------------------------------------------- */
const DRAW: Record<ArtKind, (p: Palette) => string> = {
  phone: (p) => `${shadow}
    <rect x="66" y="24" width="68" height="140" rx="15" fill="url(#body)"/>
    <rect x="70" y="28" width="60" height="132" rx="12" fill="#0b0b12"/>
    ${screen(73, 31, 54, 126, 10, p)}
    <rect x="90" y="33" width="20" height="5" rx="2.5" fill="#000"/>
    <rect x="76" y="36" width="26" height="26" rx="8" fill="${p.a}" opacity=".55"/>
    <circle cx="83" cy="43" r="5" fill="#15151d"/><circle cx="95" cy="43" r="5" fill="#15151d"/>
    <circle cx="83" cy="55" r="5" fill="#15151d"/>
    <rect x="134" y="58" width="3" height="18" rx="1.5" fill="${p.b}"/>
    <rect x="63" y="52" width="3" height="12" rx="1.5" fill="${p.b}"/>`,
  tablet: (p) => `${shadow}
    <rect x="46" y="32" width="108" height="132" rx="12" fill="url(#body)"/>
    ${screen(52, 38, 96, 120, 8, p)}
    <circle cx="100" cy="35" r="1.6" fill="#000"/>`,
  laptop: (p) => `${shadow}
    <rect x="42" y="42" width="116" height="76" rx="7" fill="url(#body)"/>
    ${screen(48, 48, 104, 64, 4, p)}
    <path d="M30 122h140l10 20H20z" fill="url(#body)"/>
    <rect x="84" y="128" width="32" height="4" rx="2" fill="${p.b}"/>`,
  desktop: (p) => `${shadow}
    <rect x="62" y="26" width="76" height="140" rx="10" fill="url(#body)"/>
    <rect x="70" y="36" width="60" height="52" rx="6" fill="#0b0b12"/>
    <rect x="74" y="40" width="52" height="44" rx="4" fill="${p.a}" opacity=".3"/>
    <circle cx="100" cy="118" r="18" fill="none" stroke="${p.c}" stroke-opacity=".5" stroke-width="3"/>
    <circle cx="100" cy="118" r="7" fill="${p.a}"/>
    <rect x="72" y="150" width="56" height="4" rx="2" fill="${p.b}"/>`,
  monitor: (p) => `${shadow}
    <rect x="26" y="36" width="148" height="92" rx="8" fill="url(#body)"/>
    ${screen(32, 42, 136, 80, 4, p)}
    <rect x="88" y="128" width="24" height="24" fill="${p.b}"/>
    <rect x="66" y="150" width="68" height="7" rx="3.5" fill="url(#body)"/>`,
  keyboard: (p) => `${shadow}
    <rect x="24" y="72" width="152" height="58" rx="9" fill="url(#body)"/>
    ${Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 13 }, (_, c) =>
        `<rect x="${32 + c * 11}" y="${80 + r * 12}" width="9" height="10" rx="2.5" fill="${r === 3 && c > 3 && c < 9 ? p.a : '#15151d'}"/>`).join('')).join('')}`,
  mouse: (p) => `${shadow}
    <path d="M100 34c26 0 40 22 40 54s-14 52-40 52-40-20-40-52 14-54 40-54z" fill="url(#body)"/>
    <path d="M100 34v40" stroke="${p.c}" stroke-opacity=".35" stroke-width="2"/>
    <rect x="96" y="46" width="8" height="18" rx="4" fill="${p.a}"/>`,
  headphone: (p) => `${shadow}
    <path d="M52 112V96a48 48 0 0 1 96 0v16" fill="none" stroke="url(#bodyS)" stroke-width="13" stroke-linecap="round"/>
    <rect x="36" y="98" width="30" height="52" rx="14" fill="url(#body)"/>
    <rect x="134" y="98" width="30" height="52" rx="14" fill="url(#body)"/>
    <rect x="42" y="106" width="18" height="36" rx="9" fill="${p.a}" opacity=".7"/>
    <rect x="140" y="106" width="18" height="36" rx="9" fill="${p.a}" opacity=".7"/>`,
  earbuds: (p) => `${shadow}
    <rect x="56" y="86" width="88" height="62" rx="20" fill="url(#body)"/>
    <path d="M56 112h88" stroke="${p.b}" stroke-width="2"/>
    <circle cx="78" cy="60" r="15" fill="url(#body)"/><rect x="73" y="66" width="10" height="26" rx="5" fill="url(#body)"/>
    <circle cx="122" cy="60" r="15" fill="url(#body)"/><rect x="117" y="66" width="10" height="26" rx="5" fill="url(#body)"/>
    <circle cx="100" cy="130" r="4" fill="${p.a}"/>`,
  speaker: (p) => `${shadow}
    <rect x="62" y="26" width="76" height="140" rx="26" fill="url(#body)"/>
    <circle cx="100" cy="76" r="24" fill="#0d0d14"/><circle cx="100" cy="76" r="12" fill="${p.a}" opacity=".8"/>
    <circle cx="100" cy="128" r="16" fill="#0d0d14"/>
    <rect x="86" y="152" width="28" height="4" rx="2" fill="${p.a}" opacity=".7"/>`,
  watch: (p) => `${shadow}
    <rect x="82" y="18" width="36" height="42" rx="12" fill="${p.b}"/>
    <rect x="82" y="140" width="36" height="42" rx="12" fill="${p.b}"/>
    <rect x="62" y="52" width="76" height="96" rx="24" fill="url(#body)"/>
    ${screen(69, 59, 62, 82, 19, p)}
    <circle cx="100" cy="86" r="14" fill="${p.a}" opacity=".85"/>
    <rect x="82" y="112" width="36" height="5" rx="2.5" fill="${p.c}" opacity=".5"/>
    <rect x="138" y="82" width="6" height="16" rx="3" fill="${p.c}"/>`,
  tv: (p) => `${shadow}
    <rect x="14" y="38" width="172" height="98" rx="6" fill="url(#body)"/>
    ${screen(19, 43, 162, 88, 3, p)}
    <rect x="92" y="136" width="16" height="18" fill="${p.b}"/>
    <rect x="58" y="152" width="84" height="6" rx="3" fill="url(#body)"/>`,
  console: (p) => `${shadow}
    <path d="M76 26h48l16 148H60z" fill="url(#body)"/>
    <rect x="86" y="26" width="12" height="148" fill="#0b0b12" opacity=".55"/>
    <circle cx="118" cy="150" r="4" fill="${p.a}"/>`,
  controller: (p) => `${shadow}
    <path d="M56 74h88c16 0 26 14 30 40 5 30-4 44-18 44-12 0-16-14-30-14H74c-14 0-18 14-30 14-14 0-23-14-18-44 4-26 14-40 30-40z" fill="url(#body)"/>
    <rect x="68" y="98" width="8" height="24" rx="4" fill="#15151d"/><rect x="60" y="106" width="24" height="8" rx="4" fill="#15151d"/>
    <circle cx="132" cy="100" r="6" fill="${p.a}"/><circle cx="146" cy="112" r="6" fill="${p.a}" opacity=".7"/>
    <circle cx="118" cy="112" r="6" fill="${p.a}" opacity=".7"/><circle cx="132" cy="124" r="6" fill="${p.a}" opacity=".7"/>`,
  camera: (p) => `${shadow}
    <rect x="34" y="62" width="132" height="86" rx="12" fill="url(#body)"/>
    <rect x="78" y="46" width="44" height="20" rx="6" fill="${p.b}"/>
    <circle cx="100" cy="106" r="32" fill="#0d0d14"/>
    <circle cx="100" cy="106" r="24" fill="none" stroke="${p.c}" stroke-opacity=".45" stroke-width="3"/>
    <circle cx="100" cy="106" r="13" fill="${p.a}" opacity=".85"/>
    <circle cx="148" cy="78" r="5" fill="${p.c}" opacity=".6"/>`,
  drone: (p) => `${shadow}
    <rect x="78" y="82" width="44" height="34" rx="10" fill="url(#body)"/>
    <path d="M78 88 44 62M122 88l34-26M78 110l-34 26M122 110l34 26" stroke="${p.b}" stroke-width="8" stroke-linecap="round"/>
    ${[[44, 62], [156, 62], [44, 136], [156, 136]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="7" fill="${p.a}"/><ellipse cx="${x}" cy="${y}" rx="26" ry="4" fill="${p.c}" opacity=".28"/>`).join('')}
    <circle cx="100" cy="120" r="8" fill="#0d0d14"/>`,
  sneaker: (p) => `${shadow}
    <path d="M32 132c0-16 8-22 18-30l24-20 16 14 20-6 28 22c14 8 30 12 30 24 0 8-6 12-16 12H44c-8 0-12-6-12-16z" fill="url(#body)"/>
    <path d="M32 138h136" stroke="${p.b}" stroke-width="8" stroke-linecap="round"/>
    <path d="M74 82l16 14M92 96l20-6" stroke="${p.c}" stroke-opacity=".6" stroke-width="3"/>
    <circle cx="128" cy="112" r="6" fill="${p.a}"/>`,
  jacket: (p) => `${shadow}
    <path d="M74 34h52l32 22-14 30-12-6v82H68V80l-12 6-14-30z" fill="url(#body)"/>
    <path d="M100 34v128" stroke="${p.b}" stroke-width="3"/>
    <path d="M74 34l26 20 26-20" fill="none" stroke="${p.c}" stroke-opacity=".5" stroke-width="3"/>`,
  tshirt: (p) => `${shadow}
    <path d="M76 38h48l34 20-16 28-10-5v78H68V81l-10 5-16-28z" fill="url(#body)"/>
    <path d="M76 38a24 24 0 0 0 48 0" fill="none" stroke="${p.c}" stroke-opacity=".5" stroke-width="3"/>`,
  bag: (p) => `${shadow}
    <path d="M50 66h100l10 96H40z" fill="url(#body)"/>
    <path d="M76 66V52a24 24 0 0 1 48 0v14" fill="none" stroke="${p.c}" stroke-opacity=".65" stroke-width="6"/>
    <rect x="86" y="98" width="28" height="10" rx="5" fill="${p.a}"/>`,
  perfume: (p) => `${shadow}
    <rect x="88" y="26" width="24" height="20" rx="4" fill="${p.b}"/>
    <rect x="80" y="44" width="40" height="14" rx="4" fill="${p.c}" opacity=".7"/>
    <rect x="62" y="58" width="76" height="106" rx="14" fill="url(#body)"/>
    <rect x="72" y="82" width="56" height="58" rx="8" fill="#0d0d14" opacity=".35"/>
    <rect x="80" y="92" width="40" height="6" rx="3" fill="${p.c}" opacity=".55"/>`,
  skincare: (p) => `${shadow}
    <rect x="74" y="52" width="52" height="112" rx="16" fill="url(#body)"/>
    <rect x="86" y="28" width="28" height="26" rx="6" fill="${p.b}"/>
    <rect x="84" y="88" width="32" height="40" rx="6" fill="${p.c}" opacity=".3"/>`,
  chair: (p) => `${shadow}
    <path d="M56 42h88a12 12 0 0 1 12 12v54H44V54a12 12 0 0 1 12-12z" fill="url(#body)"/>
    <rect x="38" y="106" width="124" height="26" rx="10" fill="url(#body)"/>
    <path d="M56 132v34M144 132v34" stroke="${p.b}" stroke-width="8" stroke-linecap="round"/>
    <path d="M60 60h80M60 78h80" stroke="${p.c}" stroke-opacity=".28" stroke-width="3"/>`,
  sofa: (p) => `${shadow}
    <rect x="26" y="76" width="148" height="52" rx="14" fill="url(#body)"/>
    <rect x="34" y="54" width="132" height="34" rx="12" fill="${p.b}"/>
    <rect x="22" y="82" width="22" height="44" rx="10" fill="url(#body)"/>
    <rect x="156" y="82" width="22" height="44" rx="10" fill="url(#body)"/>
    <path d="M46 128v22M154 128v22" stroke="${p.b}" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 60v26" stroke="${p.c}" stroke-opacity=".3" stroke-width="3"/>`,
  lamp: (p) => `${shadow}
    <path d="M68 74l32-46 32 46z" fill="url(#body)"/>
    <path d="M100 74v78" stroke="${p.b}" stroke-width="6"/>
    <ellipse cx="100" cy="160" rx="34" ry="9" fill="url(#body)"/>
    <ellipse cx="100" cy="80" rx="18" ry="5" fill="${p.a}" opacity=".6"/>`,
  cookware: (p) => `${shadow}
    <path d="M46 82h108v34a34 34 0 0 1-34 34H80a34 34 0 0 1-34-34z" fill="url(#body)"/>
    <rect x="38" y="74" width="124" height="12" rx="6" fill="${p.b}"/>
    <rect x="154" y="70" width="34" height="9" rx="4.5" fill="${p.b}"/>
    <ellipse cx="100" cy="74" rx="54" ry="8" fill="${p.c}" opacity=".25"/>`,
  fridge: (p) => `${shadow}
    <rect x="60" y="20" width="80" height="146" rx="10" fill="url(#body)"/>
    <path d="M60 78h80" stroke="${p.b}" stroke-width="3"/>
    <rect x="126" y="44" width="5" height="24" rx="2.5" fill="${p.c}" opacity=".7"/>
    <rect x="126" y="90" width="5" height="34" rx="2.5" fill="${p.c}" opacity=".7"/>`,
  washer: (p) => `${shadow}
    <rect x="52" y="26" width="96" height="140" rx="12" fill="url(#body)"/>
    <circle cx="100" cy="112" r="34" fill="#0d0d14"/>
    <circle cx="100" cy="112" r="25" fill="${p.a}" opacity=".28"/>
    <circle cx="70" cy="48" r="5" fill="${p.c}" opacity=".7"/>
    <rect x="86" y="42" width="48" height="12" rx="6" fill="#0d0d14"/>`,
  vacuum: (p) => `${shadow}
    <circle cx="100" cy="110" r="56" fill="url(#body)"/>
    <circle cx="100" cy="110" r="42" fill="#0d0d14" opacity=".45"/>
    <circle cx="100" cy="88" r="12" fill="${p.a}" opacity=".85"/>
    <rect x="72" y="126" width="56" height="8" rx="4" fill="${p.c}" opacity=".35"/>`,
  ereader: () => `${shadow}
    <rect x="56" y="28" width="88" height="140" rx="9" fill="url(#body)"/>
    <rect x="63" y="36" width="74" height="112" rx="3" fill="#e9e4d9"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="70" y="${48 + i * 13}" width="${i % 3 === 2 ? 40 : 60}" height="4" rx="2" fill="#b9b3a6"/>`).join('')}`,
  toy: (p) => `${shadow}
    <rect x="52" y="88" width="96" height="72" rx="16" fill="url(#body)"/>
    <circle cx="76" cy="60" r="22" fill="${p.b}"/><circle cx="124" cy="60" r="22" fill="${p.b}"/>
    <circle cx="100" cy="78" r="34" fill="url(#body)"/>
    <circle cx="88" cy="72" r="5" fill="#101018"/><circle cx="112" cy="72" r="5" fill="#101018"/>
    <path d="M90 90q10 8 20 0" stroke="#101018" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  coffee: (p) => `${shadow}
    <rect x="54" y="30" width="92" height="90" rx="12" fill="url(#body)"/>
    <rect x="66" y="120" width="68" height="44" rx="8" fill="${p.b}"/>
    <rect x="84" y="128" width="32" height="26" rx="4" fill="${p.c}" opacity=".5"/>
    <circle cx="128" cy="52" r="7" fill="${p.a}"/>
    <rect x="70" y="44" width="40" height="8" rx="4" fill="#0d0d14" opacity=".5"/>`,
  supplement: (p) => `${shadow}
    <rect x="64" y="52" width="72" height="112" rx="12" fill="url(#body)"/>
    <rect x="78" y="26" width="44" height="28" rx="6" fill="${p.b}"/>
    <rect x="72" y="86" width="56" height="44" rx="6" fill="${p.a}" opacity=".35"/>
    <rect x="80" y="98" width="40" height="6" rx="3" fill="${p.c}" opacity=".6"/>`,
  helmet: (p) => `${shadow}
    <path d="M100 36a58 58 0 0 1 58 58v22H42V94a58 58 0 0 1 58-58z" fill="url(#body)"/>
    <path d="M58 100a42 42 0 0 1 84 0v16H58z" fill="#0d0d14" opacity=".7"/>
    <rect x="42" y="116" width="116" height="14" rx="7" fill="${p.b}"/>`,
  box: (p) => `${shadow}
    <path d="M100 34l64 30v72l-64 30-64-30V64z" fill="url(#body)"/>
    <path d="M36 64l64 30 64-30M100 94v72" stroke="${p.c}" stroke-opacity=".35" stroke-width="3" fill="none"/>`,
};

const cache = new Map<string, string>();

/** SVG completo (string) de um produto. */
export function productArtSvg(kind: ArtKind, palette?: string, seed = 0): string {
  const p = pal(palette);
  const draw = DRAW[kind] ?? DRAW.box;
  const hue = 258 + ((seed * 37) % 40) - 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img">
  <defs>
    <linearGradient id="body" x1="40" y1="20" x2="170" y2="180" gradientUnits="userSpaceOnUse">
      <stop stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/>
    </linearGradient>
    <linearGradient id="bodyS" x1="40" y1="20" x2="170" y2="180" gradientUnits="userSpaceOnUse">
      <stop stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/>
    </linearGradient>
    <linearGradient id="scr" x1="60" y1="20" x2="150" y2="170" gradientUnits="userSpaceOnUse">
      <stop stop-color="hsl(${hue} 70% 22%)"/><stop offset=".55" stop-color="#0c0c14"/><stop offset="1" stop-color="hsl(${hue - 14} 62% 18%)"/>
    </linearGradient>
    <radialGradient id="amb" cx=".5" cy=".38" r=".62">
      <stop stop-color="hsl(${hue} 80% 60%)" stop-opacity=".18"/><stop offset="1" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <rect width="200" height="200" fill="url(#amb)"/>
  ${draw(p)}
</svg>`;
}

/** Data URI memoizado — pronto para <img src>. */
export function productArt(kind: ArtKind, palette?: string, seed = 0): string {
  const key = `${kind}|${palette}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const uri = `data:image/svg+xml,${encodeURIComponent(productArtSvg(kind, palette, seed))}`;
  cache.set(key, uri);
  return uri;
}

/** Cor real (hex) de uma variação, para as bolinhas de seleção. */
export function paletteColor(name: string): string {
  return pal(name).a;
}

export const PALETTE_LABEL: Record<string, string> = {
  graphite: 'Grafite', titanium: 'Titânio Natural', violet: 'Violeta', silver: 'Prata',
  white: 'Branco', blue: 'Azul', gold: 'Dourado', rose: 'Rosé', green: 'Verde',
  red: 'Vermelho', cream: 'Areia', black: 'Preto',
};
