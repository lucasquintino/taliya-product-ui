import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allTokens, tokenToCssVar } from './index';
describe('operational overlay layer hierarchy', () => {
  it('keeps drawers above both mobile shell bars and below confirmation and floating layers', () => {
    expect(Number(allTokens['control.drawer.layer.backdrop'])).toBeGreaterThan(70);
    expect(Number(allTokens['control.drawer.layer.content'])).toBeGreaterThan(Number(allTokens['control.drawer.layer.backdrop']));
    expect(Number(allTokens['control.drawer.layer.content'])).toBeLessThan(Number(allTokens['control.modal.layer.backdrop']));
    expect(Number(allTokens['control.modal.layer.content'])).toBeLessThan(Number(allTokens['control.floating.layer']));
  });
  it('ships each drawer layer token to CSS and keeps the opaque product surface available', () => {
    const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
    for (const key of ['control.drawer.layer.backdrop', 'control.drawer.layer.content'] as const) expect(css).toContain(`${tokenToCssVar(key)}: ${allTokens[key]};`);
    expect(allTokens['surface.product-drawer']).toBe('#FFFFFF');
  });
});
