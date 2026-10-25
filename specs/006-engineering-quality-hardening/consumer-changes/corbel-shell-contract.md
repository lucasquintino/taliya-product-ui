# CB02 — CrmProductShell Corbel appearance contract

Status: selected next component cycle; source implementation not started. Authorized by the same25/10 user request and Internal Spec015/T055. This does not change hardening T101–T176.

## Source, anatomy and diagnostic

Exact source: Internal `specs/015-internal-platform/evidence/corbel-audit-2026-10-24/corbel/01-dashboard-overview.png` (full frame), supplemented by82/84 for narrow/tablet. Measurements in corresponding JSONs; original files retained. Current consumer screenshot98 and current library `storybook-before.png` show cool/legacy layout. Theme foundations now have static/browser evidence in `evidence/corbel-implementation/`.

Regions to converge: brand at the top left, capsule of product destinations, contextual title/actions below, continuous black tool dock vertically centered, consistent content gutter, horizontal destination strip and bottom dock on narrow widths. Avoid fixed header overlapping title and avoid multiple unnecessary scroll regions. Brand identity remains Taliya. No live/fake counters or inert global actions.

Confirmed source title CSS (matched rule on live demo): font-size clamp(28px,2.6vw,38px), weight600, line-height1.04, letter-spacing-.025em. Source dock60px/controls44px, lateral offset20px; source capsule≈714×48px with y22 in1280×720. Dock geometry adapts to the supplied tool count. Do not copy desktop absolute coordinates into all breakpoints.

## API and ownership

Proposed additive optional appearance prop on CrmProductShell: default existing behavior, Corbel opt-in. No required prop, export removal or change to callback signatures. Library receives nav/tool data and callbacks, not routes/backend identity. Existing primitive controls remain owners of semantics/focus/disabled. Appearance CSS and geometry tokens belong to the library, not Storybook or Internal feature CSS. New visual helper/slot requires its own isolated story.

Use semantic page-title tokens, not the legacy title-size token that also controls unrelated geometry. Brand/nav/dock restructuring should be explicit in the composed shell. Preserve current region flags, children, page metadata/actions, drawers and frame variants in the default appearance. Theme inheritance across portals must be addressed in CB04/consumer root, without changing global root/light behavior implicitly.

## Requirements and proof

| Requirement | Planned proof |
| --- | --- |
| CB02-R1 Default appearance remains compatible | Existing shell tests/characterization and legacy screenshot |
| CB02-R2 Corbel layout uses official components/tokens | Isolated shell story, token/architecture checks and measured browser output |
| CB02-R3 Navigation works via callbacks and keyboard | Selection/disabled/callback tests; Tab/Enter and focus evidence |
| CB02-R4 Narrow/tablet remain usable | Static captures at matching CSS viewport, no hidden destinations or overflow |
| CB02-R5 Correct title/content/overlay relationships | Measured visible title bounds, scroll and drawer overlap checks |

Consumer integration eventually supplies seven product destinations plus integration/admin tools; future areas remain marked planned. Do not silently make Today/analytics/billing/operations live. Acceptance: component-level matrix, static screenshots against source in equal CSS viewport, focus/reduced-motion/long labels. Technical checks and local visual comparison do not grant Lucas's human acceptance or certify the whole Internal.
