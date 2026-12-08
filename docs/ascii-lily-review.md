# Pink ASCII lily review

Verified on 2 December 2026. The owner requested a pink lily ASCII animation and
direct placement in the portfolio. The hero now embeds `public/ascii-lily.html`;
the existing personal illustration remains in the navigation brand.

The ascii-animation skill from
https://github.com/iart-ai/web-animation-skills was applied. Its complete command
output was read, and its rendering reference was resolved from the downloaded
supporting-files directory. The referenced screenshot helper scripts were absent,
so verification used the existing local Chrome setup.

## Recorded verification

- PASS: Production build completed after the final animation changes; `git diff --check` is clean.
- PASS: Standalone HTML opens through `file://` without dependencies or build steps.
- PASS: `?t=0`, `?t=1000`, and `?t=2600` produce three distinct frozen frames with 445, 592, and 1,039 drawn characters respectively.
- PASS: Reloading `?t=1000` produces the same SHA-256 canvas hash; seeded petal details and injected time are deterministic.
- PASS: Screenshots of all three times were inspected for petal shape, color mapping, and cell proportions.
- PASS: Live playback advances; Pause freezes the rendered time; Play resumes it.
- PASS: Bloom again restarts the bloom in normal motion mode.
- PASS: Reduced motion renders an open flower at a fixed simulated time; Bloom again retains the still frame.
- PASS: The hero and iframe have no horizontal overflow, clipping, or internal scrollbars at 320, 390, 768, 820, 1024, and 1440 px.
- PASS: The portfolio theme toggle updates the flower in both directions, preserving playback time.
- PASS: No runtime exceptions or browser error log entries were recorded.

Raw results and screenshots: `/private/tmp/personal-web-qa/lily-results.json`,
`lily-0.png`, `lily-1000.png`, `lily-2600.png`, `lily-dark.png`,
`lily-hero-desktop.png`, `lily-hero-mobile.png`, and `lily-hero-mobile-dark.png`.

## Delivery gate

- R-02 PASS: Added rendered copy contains no em dashes.
- R-03 PASS: Embedded controls remain reachable with no overflow at all tested widths.
- R-17 PASS: No personal or product statistics were introduced; character counts above are QA measurements.
- R-18 PASS: No testimonials or invented identities were introduced.
- R-23 PASS: The owner explicitly requested creation of the pink lily and direct placement in the website.
- R-24 PASS: Existing navigation destinations are preserved; the standalone artwork is a real HTML resource.
- R-25 PASS: Control text contrast is 6.57:1 in light mode and 10.39:1 in dark mode. Control border contrast is 4.38:1 and 6.29:1, above the 3:1 non-text minimum. The flower is pictorial character art.
- R-26 PASS: Pause, Play, Bloom again, and the parent theme control have recorded behavior.
- R-27 PASS: The flower is generated synchronously in the document; there is no network-loaded data or external asset requiring asynchronous data states.
- R-28 PASS: No FAQ was added.
- R-32 PASS: Controls are native named buttons with visible focus outlines and normal keyboard behavior; the iframe has a descriptive title.
- R-33 PASS: Implementation was written directly in HTML, Vue, and CSS through source patches.
- R-34 PASS: Both themes were checked in screenshots and via theme propagation assertions.
- R-35 PASS: Production build, browser checks, standalone opening, and three deterministic frame captures completed.
- R-36 PASS: No unmeasured performance, commercial, or outcome claims were introduced.
- R-37 PASS: DESIGN.md records the owner's floral direction, placement, palette purpose, and updated motion dial.
- R-38 PASS: The illustration is an explicitly requested procedural flower; no realistic personal data was fabricated.
- R-39 PASS: Native controls have names, pointer cursors, interaction states, and focus styles. The canvas has alternative text; the iframe has a title. Continuous motion has a visible pause control and honors reduced motion.
- R-40 PASS: Canvas and iframe reserve dimensions. No external font, image, script, or runtime dependency was introduced.

## Purpose, liveliness, and craft

- Purpose PASS: Pink petals and green leaves express the requested flower. Offscreen gradients model the petals; only ASCII glyphs are rendered into the visible artwork.
- Typography PASS: Monospace is required for the ASCII cell grid, with measured glyph width and corrected row height. Existing portfolio typography is preserved.
- Layout PASS: The lily occupies the existing hero visual area; the PM headline and actions remain the primary content.
- Motion PASS: The bloom eases over 2.6 seconds, followed by gentle sway. Rendering is deliberately throttled to at most 20 fps, with pause, replay, reduced motion, and hidden-document suspension.
- Liveliness PASS: ENERGY 2 / RHYTHM 2 / MOTION 2, with the requested floral signature in the hero and quieter behavior elsewhere.
- C-1 PASS: Major decisions have written reasons in DESIGN.md.
- C-2 PASS: All added interactions behave as recorded above.
- C-3 PASS: The flower is placed where the owner requested, without adding unrelated page sections.
- C-4 PASS: Responsive sizing, both themes, deterministic frames, standalone use, and reduced motion were checked.
- C-5 PASS: No product outcome claims were changed by this addition.
- Quality locks PASS: Existing page palette and actions remain consistent; the flower's pink and green are confined to its artwork and controls.

The prior portfolio review remains a record of the earlier content update.
This review supersedes its hero-image and motion descriptions. Existing webpack
asset-size and Browserslist warnings remain; the build succeeds. The local preview
server is retained for the owner. No push or production deployment was performed.
