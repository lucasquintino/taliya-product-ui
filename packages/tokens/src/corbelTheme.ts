import type { TaliyaTokenName } from "./index.js";

/** Opt-in semantic overrides; existing root/light values remain unchanged. */
export const corbelThemeOverrides = {
  "chart.line.series-stroke-width": "2.2",
  "chart.line.height": "300px",
  "chart.bar.radius": "15px",
  "type.font.primary": "Urbanist, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
  "type.page-title.size": "clamp(28px, 2.6vw, 38px)",
  "type.page-title.line-height": "calc(clamp(28px, 2.6vw, 38px) * 1.04)",
  "type.page-title.weight": "600",
  "type.page-title.tracking": "-0.025em",
  "type.panel-title.size": "22px",
  "type.panel-title.line-height": "28px",
  "type.panel-title.weight": "700",
  "control.crm-task-table.row-height": "var(--taliya-density-row-default-height)",
  "control.crm-task-table.header-height": "42px",
  "control.crm-task-table.text-size": "13.5px",
  "control.crm-task-table.header-size": "var(--taliya-type-small-size)",
  "control.crm-task-table.cell-padding-x": "14px",
  "control.crm-task-table.text-line-height": "19.575px",
  "control.segmented.padding": "3px",
  "control.toast.max-width": "400px",
  "control.avatar.xs": "22px",
  "control.avatar.sm": "28px",
  "avatar.xs": "22px",
  "avatar.sm": "28px",
  "control.checkbox.size": "16px",
  "control.height.md": "40px",
  "control.height.sm": "32px",
  "control.icon-button.md.size": "36px",
  "control.modal.width.sm": "520px",
  "control.modal.width.md": "520px",
  "control.modal.width.lg": "760px",
  "focus.ring.color": "var(--taliya-color-text-primary)",
  "focus.ring.info": "var(--taliya-color-text-primary)",
  "focus.ring.shadow": "0 0 0 3px var(--taliya-surface-segmented)",
  "focus.field.shadow": "0 0 0 1px var(--taliya-color-text-primary)",
  "control.stepper.marker.size": "28px",
  "control.toggle.track.height": "24px",
  "control.toggle.track.padding": "3px",
  "control.toggle.thumb.size": "18px",
  "control.toggle.thumb.offset": "16px",
  "control.segmented.item.height": "32px",
  "control.segmented.item.padding-x": "14px",
  "type.body.weight": "500",
  "type.nav-pill.size": "13.5px",
  "type.nav-pill.weight": "600",
  "type.body.line-height": "20.3px",
  "color.text.primary": "#121212",
  "color.text.inverse": "#f6f6f4",
  "color.text.body": "#121212",
  "color.text.secondary": "rgba(18, 18, 18, 0.66)",
  "color.text.muted": "rgba(18, 18, 18, 0.56)",
  "color.crm-empty-shell.title": "var(--taliya-color-text-primary)",
  "color.crm-auth-card.text": "var(--taliya-color-text-primary)",
  "color.crm-browser.address-icon": "var(--taliya-color-text-secondary)",
  "color.crm-kanban-text": "var(--taliya-color-text-primary)",
  "surface.product-page": "#efefed",
  "surface.glass": "#ffffffa3",
  "surface.glass-strong": "#fffffff0",
  "surface.glass-rim": "#ffffffeb",
  "surface.overlay": "rgba(18, 18, 18, 0.30)",
  "surface.modal": "var(--taliya-surface-product-drawer)",
  "surface.product-panel": "#fcfcfb",
  "surface.product-drawer": "#fcfcfb",
  "surface.panel": "var(--taliya-surface-product-panel)",
  "surface.card": "var(--taliya-surface-product-panel)",
  "surface.control": "#ffffffa3",
  "surface.product-control": "var(--taliya-surface-control)",
  "surface.control-selected": "var(--taliya-color-text-primary)",
  "surface.selected": "var(--taliya-surface-control-selected)",
  "surface.product-row": "transparent",
  "surface.control-hover": "rgba(18, 18, 18, 0.06)",
  "surface.product-row-hover": "var(--taliya-surface-control-hover)",
  "surface.field": "#ffffff8c",
  "surface.dropdown": "#fffffff0",
  "surface.segmented": "rgba(18, 18, 18, 0.06)",
  "status.success.fg": "#22735c",
  "status.success.bg": "#d5eee4",
  "status.warning.fg": "#85580a",
  "status.warning.bg": "#f5ead2",
  "status.danger.fg": "#b1412a",
  "status.danger.bg": "#f8e1da",
  "radius.control": "14px",
  "radius.card": "22px",
  "radius.panel": "28px",
  "shadow.card": "0 1px 0 #ffffffcc inset, 0 22px 44px -30px #00000038",
  "shadow.control-floating": "0 2px 8px #1428381a",
  "shadow.overlay": "0 24px 60px -18px #14283857, 0 2px 6px #14283814",
  "motion.duration.base": "200ms",
  "motion.offset.modal-y": "18px",
  "motion.ease.standard": "cubic-bezier(0.2, 0.8, 0.2, 1)"
} as const satisfies Partial<Record<TaliyaTokenName, string>>;

/** CSS aliases must be redeclared at the theme boundary: inherited aliases are already resolved. */
export function expandThemeAliases(
  tokens: Readonly<Record<string, string>>,
  overrides: Readonly<Record<string, string>>
): Record<string, string> {
  const result = { ...overrides };
  let changed = true;
  while (changed) {
    changed = false;
    const affected = new Set(Object.keys(result).map(name => `--taliya-${name.replaceAll('.', '-')}`));
    for (const [name, value] of Object.entries(tokens)) {
      if (Object.hasOwn(result, name)) continue;
      const references = [...value.matchAll(/var\((--taliya-[a-z0-9-]+)/g)];
      if (!references.some(match => affected.has(match[1]!))) continue;
      result[name] = value;
      changed = true;
    }
  }
  return result;
}
