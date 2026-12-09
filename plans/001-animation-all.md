# 001 — Smooth the garden, navigation, and page motion

- **Status**: TODO
- **Commit**: f8dec5f
- **Severity**: HIGH
- **Category**: Performance, interruptibility, easing, scroll synchronization
- **Estimated scope**: 6 files, medium

## Problem

`public/lily-garden.html:244` caps frames at 20 FPS and drops fractional elapsed time. `:162`, `:192`, `:194`, and `:213` reconstruct and sample the complete flower scene and repaint every ASCII cell on each frame. `:222` reallocates canvases on resize; `:247` restarts playback even when state is unchanged. `src/components/LilyGarden.vue:39` computes text bounds, but the component has no scroll listener. `src/views/HomeView.vue:7-10` replaces views immediately and `:61` resets scroll instantly. `src/assets/style.css:45` fades the garden over 450 ms with stock ease.

## Target

Profile the current browser rendering first. Cache reusable flower artwork and avoid full image readback and glyph reconstruction on every display frame. Coalesce resize, state, scroll, and pointer updates; skip unchanged canvas dimensions and playback state. Once the frame cost is stable, use requestAnimationFrame with elapsed-time motion and no fixed 20 FPS gate. Synchronize the text exclusion bounds on passive, frame-coalesced scroll. Add shared `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` tokens; keep UI transitions below 300 ms. Coordinate a short opacity/transform page transition with garden opacity, scroll reset, and focus. Add 150–250 ms mobile-menu reveal, disclosure expansion with native semantics, and interruptible Q&A auto-scroll. All added motion must honor reduced-motion; retain garden autoplay and no visible pause control.

## Repo conventions to follow

Vue single-file components, global styles in `src/assets/style.css`, garden renderer in a same-origin standalone HTML iframe. Existing reduced-motion handling is in `HomeView.vue:39-50` and `style.css:207-208`. No motion dependency is present; add none.

## Steps

1. Profile the garden; cache static ASCII artwork and reduce per-frame readback/glyph work.
2. Remove the 20 FPS gate only after profiling; use stable elapsed-time updates and idempotent/coalesced resize and playback state.
3. Coalesce pointer input and ease its rendered response; synchronize exclusion bounds during scroll without intercepting native scrolling.
4. Add shared easing tokens and coordinated sub-300 ms page/garden transitions. Preserve URL hash, history, focus, scroll reset, and reduced-motion behavior.
5. Animate mobile menu and native disclosures with their correct origins; make Q&A scroll interruptible and reduced-motion aware.

## Boundaries

- Do not add dependencies, scroll interception, or a visible pause button.
- Preserve the ASCII lily identity, autoplay, history navigation, focus behavior, and reduced-motion support.
- If source differs from commit f8dec5f in the listed areas, stop and report drift.

## Verification

- **Mechanical**: run existing lint and production build; no new dependencies.
- **Feel check**: profile garden while navigating and scrolling at desktop and mobile sizes; confirm flowers move continuously without starving scroll, text remains clear while scrolling, repeated navigation does not restart motion, menu/disclosures track their triggers/content, and focus lands on the new page. Test reduced motion and slow playback.
- **Done when**: garden, screen transitions, scroll synchronization, menu, disclosures, and Q&A behavior feel continuous and remain responsive to interruption.
