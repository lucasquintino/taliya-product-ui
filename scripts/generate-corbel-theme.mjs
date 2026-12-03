import { readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import { allTokens } from '../packages/tokens/dist/index.js';
import { corbelThemeOverrides, expandThemeAliases } from '../packages/tokens/dist/corbelTheme.js';
import { corbelPaletteOverrides } from '../packages/tokens/dist/corbelPalettes.js';
const target = new URL('../packages/tokens/src/tokens.css', import.meta.url);
const marker = '/* Corbel consumer appearance: opt-in, no change to the default/light theme. */';
const current = readFileSync(target, 'utf8');
let before = current.includes(marker) ? current.slice(0, current.indexOf(marker)).trimEnd() : current.trimEnd();
const rootEnd = before.indexOf('}', before.indexOf('[data-taliya-theme="light"]'));
const root = before.slice(0, rootEnd);
const missing = Object.entries(allTokens).filter(([name]) => !root.includes(`--taliya-${name.replaceAll('.', '-')}:`));
if (missing.length) {
  const additions = missing.map(([name, value]) => `  --taliya-${name.replaceAll('.', '-')}: ${value};`).join('\n');
  before = `${before.slice(0, rootEnd)}${additions}\n${before.slice(rootEnd)}`;
}
const tokens = expandThemeAliases(allTokens, corbelThemeOverrides);
const declarations = Object.entries(tokens).map(([name, value]) => `  --taliya-${name.replaceAll('.', '-')}: ${value};`).join('\n');
const variants = [];
for (const palette of ['mono', 'pastel', 'ocean', 'sage']) {
  for (const mode of ['light', 'dark']) {
    const values = expandThemeAliases(allTokens, { ...corbelThemeOverrides, ...corbelPaletteOverrides(palette, mode) });
    const lines = Object.entries(values).map(([name, value]) => `  --taliya-${name.replaceAll('.', '-')}: ${value};`).join('\n');
    variants.push(`[data-taliya-theme="corbel"][data-palette="${palette}"][data-color-mode="${mode}"] {\n  color-scheme: ${mode};\n${lines}\n}`);
  }
}
writeFileSync(target, `${before}\n\n${marker}\n[data-taliya-theme="corbel"] {\n  color-scheme: light;\n${declarations}\n}\n\n${variants.join('\n\n')}\n`);
