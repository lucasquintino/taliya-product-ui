import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allTokens, tokenToCssVar } from './index';
import { corbelThemeOverrides, expandThemeAliases } from './corbelTheme';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
function luminance(hex: string) {
  const rgb = hex.replace('#', '').match(/../g)!.map(part => parseInt(part, 16) / 255);
  const linear = rgb.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
}
function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0]! + 0.05) / (values[1]! + 0.05);
}
describe('Corbel semantic theme boundary', () => {
  it('ships overrides only inside an explicit opt-in selector and preserves the default theme', () => {
    const theme = css.match(/\[data-taliya-theme="corbel"\]\s*\{([^}]+)\}/)?.[1];
    expect(theme).toBeDefined();
    for (const [name, value] of Object.entries(expandThemeAliases(allTokens, corbelThemeOverrides))) {
      expect(Object.hasOwn(allTokens, name)).toBe(true);
      expect(theme).toContain(`${tokenToCssVar(name as keyof typeof allTokens)}: ${value};`);
    }
    const root = css.slice(0, css.indexOf('}'));
    expect(root).toContain('--taliya-surface-product-page: #F9F9FB;');
    expect(allTokens['type.font.primary']).toMatch(/^Lufga/);
    expect(allTokens['surface.product-drawer']).toBe('#FFFFFF');
  });
  it('rebinds transitive aliases at the boundary without copying unrelated defaults', () => {
    expect(expandThemeAliases({ base: 'old', alias: 'var(--taliya-base)', nested: 'var(--taliya-alias)', unrelated: 'other' }, { base: 'new' })).toEqual({ base: 'new', alias: 'var(--taliya-base)', nested: 'var(--taliya-alias)' });
  });
  it('keeps core operational text readable on the intended light and inverse surfaces', () => {
    const ink = corbelThemeOverrides['color.text.primary'];
    for (const surface of ['surface.product-page', 'surface.product-panel', 'surface.product-drawer'] as const) {
      expect(contrast(ink, corbelThemeOverrides[surface])).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(corbelThemeOverrides['color.text.inverse'], ink)).toBeGreaterThanOrEqual(4.5);
  });
});
