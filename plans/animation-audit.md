# Animation audit

Commit inspected: `f8dec5f`.

Scope: the pink ASCII garden, desktop/mobile navigation, view changes, page scroll,
disclosures, and profile Q&A. The owner reported choppy animation and explicitly
included screen transitions and scrolling. This is a source audit, not a runtime
performance measurement. Application source was not changed and no build ran.

## Reconnaissance

- Stack: Vue 3, Vue Router, Vuetify 3, global CSS, and a standalone Canvas 2D renderer embedded through a same-origin iframe. No dedicated animation library is installed.
- Motion locations: `public/lily-garden.html`, `src/components/LilyGarden.vue`, `src/views/HomeView.vue`, and `src/assets/style.css`. Native disclosures live in Project and ProfileAssistant; the mobile menu lives in Navbar.
- Conventions: theme/color tokens exist; shared easing and duration tokens do not. The only current CSS transition is garden opacity at 450 ms with CSS `ease`.
- Personality: a calm, text-led personal portfolio with a floral signature, ENERGY 2 / RHYTHM 2 / MOTION 2.
- Continuous/high-frequency surfaces: ambient garden frames, pointer input, native wheel/touch scroll, and viewport updates.
- Occasional surfaces: section navigation, browser history, theme changes, mobile menu, and disclosure toggles.
- Repeated during a short conversation: profile Q&A submissions and scrolling the answer log.
- Settled choices: automatic garden playback without a visible pause button, clear pink artwork in light mode, reduced-motion support, and suspension on content views/hidden tabs. These are preserved, not findings to reverse.
- The original retro frame-rate cap is reconsidered because the owner now explicitly requests smoother motion. Retaining ASCII does not require retaining low frame cadence.

## Vetted findings, ordered by leverage

| # | Severity | Category | Location | Finding | Fix summary |
| --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Performance | `public/lily-garden.html:244` | Rendering is gated by `delta >= 1000 / 20`; resetting the clock to `now` discards fractional timing. The scene cannot follow a 60/120 Hz display's cadence even when rendering is cheap. | Follow display refresh with stable delta handling, after reducing the render cost in finding 2. Do not promise a measured FPS until profiling confirms it. |
| 2 | MEDIUM | Performance | `public/lily-garden.html:162`, `:192`, `:194`, `:213` | Every rendered frame reconstructs geometry, reads pixels, scans the cell grid, allocates color strings, and paints occupied glyphs. This can compete with scroll and UI rendering. | Cache reusable ASCII artwork and separate expensive sampling from smooth motion/compositing. Profile before choosing cache granularity and before removing the render cap. |
| 3 | MEDIUM | Interruptibility / performance | `public/lily-garden.html:222`, `:247`, `:264`; `src/components/LilyGarden.vue:25`, `:28`, `:39` | Resize reallocates and redraws immediately; parent resize/observer messages can trigger further full redraws. Even unchanged playback state cancels the existing loop and resets its clock. | Coalesce resize/state work, avoid unchanged backing-store allocations, and make playback-state updates idempotent. Preserve elapsed animation time when only theme or text bounds change. |
| 4 | MEDIUM | Scroll synchronization | `src/components/LilyGarden.vue:25`, `:39`; `public/lily-garden.html:155` | The fixed scene's text exclusion area uses viewport coordinates from `getBoundingClientRect()`, but no scroll listener refreshes those coordinates. On an overflowing home page, text moves away from its exclusion area. | Synchronize exclusion bounds through a passive, frame-coalesced scroll update. Preserve native wheel/touch scrolling and avoid regenerating the full artwork for each scroll event. |
| 5 | MEDIUM | Easing / duration | `src/assets/style.css:45`, `:47`; `src/views/HomeView.vue:7` | The garden's navigation fade takes 450 ms with stock `ease`, while the content changes immediately. These related states run on different schedules. | Coordinate the garden fade with the selected page-transition improvement below. Keep normal UI transitions under 300 ms and use the audit's explicit ease-out token. |
| 6 | LOW | Physicality / input continuity | `src/components/LilyGarden.vue:49`; `public/lily-garden.html:174`, `:273` | Pointer updates arrive at most once every 50 ms, directly replacing the position used for flower rotation. There is no continuity between samples. | Coalesce pointer input to display frames and ease/damp the rendered response independently of input arrival. The effect is small, so confirm its visual importance after fixing the renderer. |

The frame-rate gate is confirmed from source. Actual delivered cadence, CPU cost,
long frames, and the dominant bottleneck still require runtime profiling. The
scroll exclusion defect is conditional on the home page overflowing the viewport;
it is not proof that native scroll itself drops frames.

## Missed opportunities

These are additive and separately selectable, rather than defects being silently
added to the corrective scope.

| ID | Priority | Location | Opportunity |
| --- | --- | --- | --- |
| A | Requested / primary | `src/views/HomeView.vue:7`, `:61` | Coordinate section exit/entry, scroll reset, and focus. Currently `v-if` replaces the entire view and `scrollTo({ behavior: 'instant' })` resets it immediately. A short transform/opacity transition can make the screen change coherent without showing two readable pages on top of each other. Pair this with finding 5. |
| B | Optional | `src/assets/style.css:185`, `:186`; `src/components/Navbar.vue:15` | The mobile menu switches directly between `display:none` and `display:grid`. A 150–250 ms trigger-anchored reveal can explain its spatial relationship. |
| C | Optional | `src/components/Project.vue:32`, `:59`; `src/components/ProfileAssistant.vue:2` | A shared short disclosure transition could soften the layout changes from expanding case studies, screenshots, and profile Q&A. Preserve native semantics and do not block input while animating. |
| D | Optional | `src/components/ProfileAssistant.vue:44` | Q&A currently assigns `scrollTop = scrollHeight` immediately. A short native, interruptible scroll can make a new answer easier to follow; retain instant behavior for reduced motion. |

Native wheel and touch scrolling are not established defects. No evidence from
this audit justifies a scroll-interception library or scroll-linked decorative
reveals. Renderer optimization should be profiled before changing scroll physics.

## Category coverage and rejected findings

1. Purpose & frequency: cleared. Ambient motion belongs to the owner's chosen identity. No command-palette or high-frequency keyboard animation was found.
2. Easing & duration: finding 5; future view/menu transitions should use shared curves and a consistent duration scale.
3. Physicality & origin: finding 6 and optional opportunity B. No `scale(0)` or incorrect centered modal origin was found.
4. Interruptibility: finding 3. Existing garden opacity is a CSS transition and can retarget; no restarting keyframe-based toggle was found.
5. Performance: findings 1–3. No `transition: all`, large animated blur, or continuously animated CSS layout property was found in the current interface.
6. Accessibility: cleared for current motion. Decorative animation follows reduced motion, suspends when hidden/inactive, and hover rules do not move elements. The broad reduced-motion transition override was reviewed but is not presented as a defect: the sole existing fade is decorative. New essential UI feedback can retain brief opacity-only transitions if selected. The requested absence of a visible pause control is not re-litigated.
7. Cohesion & tokens: no current duplication finding because there is only one CSS transition. Shared tokens belong in the plans when new transitions are introduced.
8. Missed opportunities: A–D above, capped at four.

## Suggested selection and dependencies

Recommended core package: findings **1–6 plus A**, covering the scene, page changes,
and scroll synchronization requested by the owner. Optional polish: **B–D**.

Recommended order: profile and optimize the renderer (2), stabilize scheduling
(1 and 3), synchronize scroll/input (4 and 6), then coordinate section motion
(5 and A). Findings 5 and A should share a plan because they are one navigation
transition. A higher render rate should not be shipped before the underlying
per-frame cost has been checked.

Implementation plans have not been written yet. The selected skill requires the
owner to select findings before plan creation, and it prohibits direct source
edits during this audit. An authorized execution phase can use isolated executor
worktrees after the plans exist.

## Skill references

The complete CLI output was read from the temporary output file. Supporting
resources were resolved from the directory returned by that command:

- `/var/folders/n3/qyv9sj9s5n7b8xyjwbw82k_80000gn/T/skills-use-C95y91/improve-animations/SKILL.md`
- `/var/folders/n3/qyv9sj9s5n7b8xyjwbw82k_80000gn/T/skills-use-C95y91/improve-animations/AUDIT.md`
- `/var/folders/n3/qyv9sj9s5n7b8xyjwbw82k_80000gn/T/skills-use-C95y91/improve-animations/PLAN-TEMPLATE.md`
