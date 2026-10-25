# Corbel appearance — authorized consumer change

Date: 2026-10-25. Status: IMPLEMENTING, not visually accepted.

## Authorization and scope

Lucas explicitly requested “crie uma meta para esses ajustes e inicie”, following the completed Corbel audit in Taliya Internal commit7c53029. This authorizes implementation of CB01–CB12 in Internal Spec015 and the official library changes they require. It does not retroactively change the completed hardening T101–T176 or certify a new release. Existing hardening approval/certification remains historical evidence for its exact revision, not evidence for these changes. Current user authorization supersedes the root's older SDD-only/old-image restriction for this bounded appearance change; no additional confirmation is required.

The consumer feature selected for this work is `/Users/lucasquintino/Projects/taliya-internal/specs/015-internal-platform`. Its readiness guard passed before implementation. The library's legacy006 pointer and hardening gates remain unchanged; this record is the package-owned implementation contract for that consumer feature, not a second hardening implementation claim. No gate, baseline or threshold is weakened.

## Approved source and diagnostic

Source: `/Users/lucasquintino/Projects/taliya-internal/specs/015-internal-platform/evidence/corbel-audit-2026-10-24/corbel/01-dashboard-overview.png`, exact full screenshot; extraction target in this slice: neutral surfaces, text, font family, panel/control radius and motion foundations. The current `CRM / Shell / Components / Product Shell Configurable Internal` story was opened before edits; saved screenshot at Internal `evidence/corbel-implementation/storybook-before.png`.

Regions: Corbel has warm neutral page#efefed, ink#121212, panels#fcfcfb, Urbanist and panel radius22; current Internal story has cool#f9f9fb, Lufga, heavier titles and different panel geometry. The reference also has a capsule top nav and black continuous dock; those geometry changes belong to CB02, not this token slice. Preserve brand colors and overlay layer order.

Owner: `@taliya/tokens` owns the scoped theme values; `@taliya/crm` will own shell geometry. Reusable values are token overrides, never story-only anatomy. Smallest hypothesis: a scoped semantic-token override changes the preview while the existing root/light tokens remain unchanged. Font loading and shell geometry remain named visual gaps until implemented/measured.

## Contract, plan and traceability

| Requirement | Implementation | Evidence |
| --- | --- | --- |
| CB01-R1 Preserve existing light/root appearance | Additive `[data-taliya-theme="corbel"]` block; no edits to existing values | Focused regression checks + legacy story |
| CB01-R2 Official warm neutral foundations | Typed internal theme override map, existing semantic keys | CSS/map integrity, core contrast and token audit |
| CB01-R3 Inspectable isolated preview | `Foundations / Tokens / Corbel / Theme` story composed of existing components | Browser screenshot; static certification still pending |
| CB01-R4 No false acceptance | In-progress ledger with font/geometry/visual limits | Internal progress and this record |

Execution: contract/diagnostic → red tests → theme map/CSS → isolated story → focused package checks/token audit → browser comparison → record gaps. One component cycle at a time; do not start the next component while critical visual gaps remain. No package/version/publication/consumer-vendor refresh before the component slice is ready for its own next gate.

## Verification status

Implementation started. No final1:1 claim, static Storybook certification or human acceptance. No backend/data/provider/auth changes. Theme selector is additive style API; token map remains internal and is not a new root runtime export. Semver decision for a future distribution: additive minor; no release/version change in this slice.

## Checkpoint — CB01 Em ajuste

Implemented scoped semantic overrides and deterministic CSS alias expansion. The first visual probe was rejected: the boundary had the new base value, but inherited shell aliases still resolved to the old cool surface. The winning probe redeclares transitive aliases at the boundary; browser then measured shell RGB239,239,237. Existing root/light values are unchanged. Theme preview selection changed to Prestadores and its content updated.

Evidence owner: Internal Spec015 `evidence/corbel-implementation/`. Token tests11passed; tokens build/typecheck, Storybook typecheck, focused lint and token audit passed. The lint initially flagged missing explicit Node URL import in the generator; fixed and rechecked. No baseline changed. Generator command: build `@taliya/tokens`, then `node scripts/generate-corbel-theme.mjs`.

| Component | Contract | Story | Reuse | States | Behavior | Screenshot compared | 1:1 | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Scoped Corbel theme | Pass | Pass | Pass | Partial | Preview selection pass | Compared | Pending | Em ajuste |

Next: licensed Urbanist asset/provenance, remaining token/state review and static screenshot comparison. CB02 geometry has not started. No vendor/package publication/version update, human acceptance or batch completion claim. Dev Storybook on loopback6007 remains available for continued local inspection.

## Checkpoint25/10 — self-hosted font and static foundation evidence

Urbanist normal variable100–900 is bundled unmodified from google/fonts revision8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5, with OFL/provenance/hash. Package dry-run includes the font/license; static build emitted identical84840bytes. CDP platform-font evidence confirms custom Urbanist glyphs, not only a declared font-family. Static screenshot inspected; Tab/Enter selected Prestadores and updated content. Success/warning/danger colors match the measured source; core/status contrast checks pass.

12token tests, token build/typecheck, Storybook typecheck, focused lint and token audit pass. Static build passes with existing bundler directive/chunk-size warnings. No baseline or warning threshold changed. Initial static module loading failed transiently; reloading the same build rendered correctly, with the failure retained as a limit.

Rejected scope coupling: the legacy title-size token is also used as geometry in other components. Removed its appearance overrides and used semantic page-title roles; CB02 will bind the new shell title to these roles. Legacy geometry remains unchanged. Current preview is a foundation review, not the final Corbel shell.

Status: foundations implemented/observed locally, full visual/human acceptance pending. Next component cycle: CrmProductShell Corbel appearance/top navigation/dock. Consumer vendor and package versions remain unchanged. Evidence: Internal `evidence/corbel-implementation/font-foundation-result.json` and `corbel-theme-static.jpg`.
