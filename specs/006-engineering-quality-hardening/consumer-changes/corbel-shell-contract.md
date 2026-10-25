# CB02 — CrmProductShell Corbel appearance contract

Status: implementation in adjustment; opt-in source and isolated story added, consumer adoption and final visual review pending. Authorized by the same25/10 user request and Internal Spec015/T055. This does not change hardening T101–T176.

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


## 25/10 implementation checkpoint

`CrmProductShell appearance="corbel"` composes the existing brand, navigation, icon controls, metadata/actions and children. A separate opt-in shell anatomy avoids carrying the legacy fixed header offsets into the new layout. The default DOM/classes/callbacks remain characterized by the existing focused shell tests. No backend/routing imports and no new helper component/export.

Story: `CRM / Shell / Corbel / Navigation` (`crm-shell-corbel--navigation`). The seven product destinations include explicitly disabled planned areas; four dock actions update only local demonstration state. No global buttons, provider claims, counters or fake business mutations are introduced.

Source-measured geometry promoted to `layout.corbel-shell.*`: dock60, controls44, top22, content inset100 and nav max714 px. These are documented source-geometry exceptions; existing foundation spacing/radii/colors cover the rest. Title tracking is a semantic token with default0 and opt-in-.025em.

Regional diagnostic/probes: source top nav is a continuous capsule, whereas the previous token preview had separate controls and no dock. Source title is600/responsive; old shell bound it to27/700. New anatomy uses semantic title tokens and flow layout; dock alone is viewport-positioned. An initial grid with a flexible identity column pushed the capsule to the right; replaced by an auto identity / flexible centered destinations / auto actions grid, matching the source's region distribution while accepting supplied labels/actions. Dock height follows supplied tools, rather than adding source-only controls.

Focused proof:9 shell/callback tests (including3 opt-in tests);12 token tests; CRM/docs types, focused lint and token audit. Tab/Enter changed Comercial→Prestadores with visible focus. At400×800 CSS, document width400, destination viewport368 with horizontal scrolling, content width368 and dock212×60 at the bottom. Screenshot resizing produced compositor artifacts; those frames are rejected, not parity evidence. Desktop static capture and remaining frame/drawer/long-label matrix must be recorded before visual closure. Integration with the Internal vendor remains pending.


| Component | Contract | Isolated story | Reuse | States | Behavior | Screenshot comparison | 1:1 | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CrmProductShell / Corbel | Pass | Pass | Pass: official primitives/tokens | Partial: selected/disabled/mobile; overlays/frames pending | Pass for supplied navigation/tools | Desktop checkpoint; responsive artifact rejected | Pending | In adjustment |

Next: review the final static desktop capture and selected dock state, finish frame/drawer/long-label cases, then adopt through the official package refresh in Internal. CB03–CB12 and Internal015 external gates remain open. No acceptance or publication is implied by this checkpoint.


Static checkpoint: final Storybook build passed and the final CSS bundle contains the corrected selected-dock specificity. At1082×770 CSS the static shell has no horizontal document overflow, dock60×212, nav668×48 and title28.1273px/600. Clicking Administração set its selected background to246/246/244 and ink18/18/18, confirmed visually in the saved static capture. Earlier desktop probe is retained only as a diagnostic, not final parity. Static capture does not certify 1:1 or resolve the responsive/frame/drawer matrix.


Consumer checkpoint25/10: following Lucas's question about library versus application work, prioritize the actual fullscreen Internal adoption now, without declaring the entire visual matrix complete. The remaining window/frame and final pixel comparison cases remain tracked. Corbel is applied at the Internal document root so portal-based controls inherit the same tokens. The local package cohort advances to0.1.3-internal.5, with no registry publication. Existing default library consumers remain opt-in; operational data/routes/commands remain in Internal.

25/10 capsule density cycle: consumer measurement showed981px of labels in a714px viewport because each planned destination repeated a long suffix. Add optional description to the existing nav item/primitive (no new component). Visible labels remain short; disabled planned areas expose `label · Planejado` as accessible name and `Planejado` as native title. This preserves explicit availability without repeating status text in the capsule. Existing routes/selection/callbacks are unchanged. Isolated chrome story includes the disabled-described item. Proof: semantic nav test plus real consumer measured overflow.
