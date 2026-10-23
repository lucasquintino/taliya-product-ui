# Bounded Internal correction — 2026-10-23

Lucas requested “Corrija” after the Internal H01–H14 exploratory report. This authorizes this local bug-fix slice, not a new library-wide hardening/certification program or publication. Internal Spec014 FR013–016 is the requirement and acceptance contract. Preserve006 approval/history and unrelated components.

Observed references: Internal audit images12/17/24 and current Modal AllStates Storybook captured in the Internal evidence directory before changes. Original image09/21 Windows crops are not available in this checkout; no new 1:1 certification is claimed. Existing anatomy, tokens, inline example geometry and variants remain references; correction concerns layering, containment, encoding, inert controls and overlap.

Regional diagnostic: modal z-index41 sits below shell drawer50/mobile70; a large form's right edge and title are covered. Medium216px is an intentional compact reference, so the consumer selects existing large560px for an operational form. Large max-width must also cap to the viewport with token spacing. Nested Select menus must stay above the modal. Escape bubbles into the consumer drawer listener. Card fact label uses56px with nowrap and overflows into the value. Fixed pagination renders a button without callback.

Minimal probes: elevate modal backdrop/content above the shell, floating menus above modals, retain inline positioning; stop consumed Escape; wrap fact labels inside their existing column; render page-size text when callback absent. No new visual anatomy, backend behavior or colors. Component contracts: Modal existing form/simple/destructive and isolated PrimitiveModal story; TablePagination existing controlled/fixed size in primitive data table stories; KanbanCard existing rich/compact contracts and isolated CrmBatch9KanbanCard story. Tests cover accessible description and fixed/actionable pagination; consumer tests cover actual nesting, focus, width and recovery.

Tokens: control.modal.layer.backdrop80, control.modal.layer.content81, control.floating.layer90, control.tooltip.layer100. They define ordering above the existing shell mobile70, not spacing/color debt. CSS uses token references. Package versions use local prerelease0.1.3-internal.3 with concrete packed dependencies. Artifacts are consumed together from Internal vendor; never edit installed node_modules or publish in this task.

Verification and completion matrix will be recorded after rendered consumer and static Storybook inspection. Historical image parity and global library approval remain separate.

Probe refinement: modal96% white allowed background text to bleed through, so overlay modals use surface.modal as an alias to raw.white; inline reference examples retain their surface. Triggerless dialogs remember/restore the previous focused control. Tests are red then green; token audit passes without a baseline update.

Mobile pagination probe: existing display:grid ignored flex-direction at the breakpoint, producing a zero-width page-size cell and overlapping text. Mobile now uses one grid column and a wrapping status beside navigation; desktop geometry is unchanged.


## Functional verification, 2026-10-23

| Component | Contract | Isolated story | Reusable architecture | Variants/states | Real behavior in local mock consumer | Screenshot compared | New canonical 1:1 | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Modal | Existing image09 anatomy; large operational form | Primitives/UI/Modal/AllStates | tokens + official ui | default/form; mobile; error; nested dropdown | PASS layering, consumed Escape, focus restoration, visible error/draft | Before/after Internal + static Storybook inspected | PENDING original crop unavailable | Local functional correction; visual certification pending |
| TablePagination | Existing image10 footer and callbacks | Primitives/UI/TablePagination/AllStates | official ui | fixed/actionable; desktop/narrow | PASS fixed text, callback button retained, navigation, mobile containment | Static story + Internal narrow footer inspected | PENDING original crop unavailable | Local functional correction; visual certification pending |
| KanbanCard | Existing image21 title/meta/facts/footer | CRM/Kanban/KanbanCard/AllStates | official crm; no consumer copy | source/selected/waiting/blocked | Fact label wraps within existing56px column | Static all-states inspected against prior observed overlap | PENDING original crop unavailable | Local functional correction; visual certification pending |

The screenshots and command logs are preserved by the consumer at `specs/014-internal-stabilization/evidence/remediation-h01-h14/` in taliya-internal. UI tests66passed; focused lint and package typecheck/build are recorded there, along with token audit and final static Storybook build. Internal browser regressions cover desktop and mobile emulation; they are not Lucas's acceptance. No package publication, provider access or global library closure. Historical approvals above are not new approvals for this patch.

Accepted probes: tokenized ordering, opaque non-inline surface, prior-focus reference, wrapping fact label, mobile grid columns. Rejected intermediate probe: 96% modal surface permitted background text bleed. Intermediate consumer tarballs were replaced by final0.1.3-internal.3; old published/local historical artifacts are preserved.
