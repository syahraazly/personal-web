# Syahra's pink garden

The owner requested the website model of https://www.daoho.dev/, adapted to pink
lilies and her focus on Product & Project Management, backed by software engineering.
The earlier indigo hero and long scrolling homepage are superseded by this brief.

Reading this as: a personal product portfolio for recruiters and collaborators,
with an intimate, text-led garden and a full-screen ASCII floral scene.
ENERGY 2 / RHYTHM 2 / MOTION 2.

## Reference and identity

The reference was inspected in desktop and phone browsers. Its relevant traits
are a full-viewport character animation, a small centered navigation, compact
monospace introduction near the lower left, and secondary project views. Those
traits guide the composition. All biography, project stories, links, and floral
geometry belong to this portfolio; no reference code or koi assets are reused.

- Color: dark plum makes the pink lilies the visual signature. Blush white provides the light theme. Dusty rose accents links; green is limited to the flower leaves.
- Light artwork: saturated rose glyphs, bold character weight, and stronger opacity keep the lilies visible on blush white. The introduction exclusion area still fades the artwork behind text.
- Typography: system monospace connects the short personal introduction to the ASCII artwork. Body text remains 16px; navigation and secondary metadata use 14px.
- Layout: a quiet full-screen garden opens the site; Projects, About, and Contact each have a dedicated view so the introduction remains concise.
- Navigation: the centered desktop links become a labeled mobile menu. URL fragments, browser history, the current-view indicator, and main-content focus remain functional.
- Artwork: procedurally drawn six-petaled lilies are sampled into colored ASCII cells. Cropped flowers around the screen edges create the sense of entering a larger garden.
- Readability: the character field fades around the actual introduction bounds. Navigation and animation controls have solid backgrounds, and secondary views strongly reduce the artwork opacity.
- Motion: gentle seeded drift, petal motion, cursor-driven wind, and tap ripples invite exploration. The owner explicitly requested automatic movement without a visible garden pause/play control. The scene follows the device's reduced-motion preference and automatically suspends on content views and hidden browser tabs.
- Spacing: the wide desktop garden keeps the reference's calm negative space. On phones, the flowers sit above the introduction and the content can grow vertically with enlarged text.
- Shape: content uses typography, whitespace, and simple rules. Only the compact mobile navigation and small controls have modest rounded corners.

## Content

The hero presents Syahra's Product & Project Management focus and software engineering background.
The product stories describe decisions in RelaOne, Mori-chan, and SARAS. Historic
engineering job titles and the established responsibilities are preserved.

Employment dates and responsibilities follow the owner's current shared CV.
CV and portfolio destinations are centralized in `src/data/profile.js`. Product
research, prioritization, scope, coordination, and delivery support the combined
Product & Project Management positioning. Historical job titles remain accurate.
Team outcomes and individual contributions are distinguished; adoption and
business impact metrics are not inferred.

CV and portfolio links now point to the owner's current Google Docs CV and Google
Drive folder, as requested, rather than the older local PDF. The Google Docs text
and anonymous Drive folder view were read to verify those sources. Gallery and
blog links from the reference are omitted because this portfolio has no such
content. Product work, education, experience, and contact details remain accessible
through the new navigation.

After checking the live website, the checkout was synchronized to remote commit
`4c3a8c1`. Its Octomobile Portal, SALMA, iHLD, and FitChick project data and eight
screenshots are retained beneath the three featured PM cases. Historical student
projects (Wikusama, PERSADA, and START) are no longer displayed. Screenshot
disclosures keep the page readable while preserving access to the visual work.

The featured cases include direct TestFlight invitations for RelaOne and Mori-chan
and the verified App Store listing for SARAS. RelaOne visibly states that its demo
uses dummy data. Earlier private Miro board references were superseded by the
owner's direct invitation URLs and are not presented as installation links.

The remote's profile Q&A is retained as an optional Contact disclosure, with
answers updated to the current CV and Product & Project Management direction. Questions are
answered from the portfolio's public profile notes; no external chat service is
introduced.

## Rendering and delivery

`public/lily-garden.html` is a self-contained renderer with deterministic `?t=N`
frames. `LilyGarden.vue` embeds it as decorative background art. Same-origin
messages synchronize theme, playback, pointer input, and the text exclusion area
without reloading the animation. The garden renderer also opens directly in a
browser as a standalone HTML file.

The site defaults to dark for a new visitor and respects an existing saved theme.
No external font or animation runtime is required. Unused font imports from the
previous visual design have been removed from the active entry point.

This project retains its existing GitHub/Vercel arrangement. The design builds on
the latest repository project data and assets, with the pink garden presentation
and updated career narrative applied together.

## Clean revamp (December 2026)

This supersedes the layout, navigation and garden notes above where they differ.

- Layout: one 880px reading column for every section and inner page, with even
  vertical rhythm and no tinted section bands.
- Garden: the ASCII lily garden stays behind the whole page. It is full strength
  behind the hero, dims to 30% behind the reading sections, and only animates while
  the hero or the contact section is on screen. The camera barely dips, so the meadow
  stays at the bottom of the screen. Hero text sits on one soft pool of background
  instead of per-line highlight boxes.
- ASCII: flowers are drawn with fill glyphs and direction strokes (/ \ | -), clouds are
  typed, section titles open with the `.:*~*:.` flourish (hidden from screen readers),
  inner pages carry a fading strip of the ASCII lily artwork, and project previews sit
  on it too. Booth photos map tones to measured glyph coverage.
- Navigation: a fixed top bar on the home page (Work, Experience, Draw, Contact and the
  theme toggle) that gains a blurred backdrop once the page scrolls; inner pages use
  the same bar with contextual links. The bottom dock and the profile Q&A are removed.
- Positioning: Product & Project Management first, with the software engineering
  background, and currently learning DevOps.

## Page system (December 2026)

Direction: keep the mono type, the pink palette and the ASCII garden, and make every section follow the same rules, after the one-column consistency of cloudev.netlify.app (used as a reference for structure, not copied).

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2. The hero garden and the booth are the loud moments; the reading sections stay quiet and alike.

- **Column:** one 720px column (`--page-width`) on every page. Case studies stack text, then screens.
- **Section label:** every section opens with `.section-label`: a 15px bold title after a pink `*`, with an optional link or filter on the right. No large section headings and no intro paragraph under the label.
- **The asterisk** is the site's mark: section labels, the active item of a `.text-switch` (`* All / Software / PM`, `* Photo booth / Drawing board`), and sub-headings on case studies.
- **Type sizes:** 15px for titles and body, 13px for meta. A title and its description differ by colour (text vs muted), not size. Sub-page H1s share one pink size and are the page's focal point. The contact line is the one larger sentence.
- **Cards:** a project card is media, title and a one-line `tagline`. The whole card opens the case study; store links live on the case study.
- **Rows:** `.term-rows` (term | description) for ways of working, volunteer duties and skill groups.
- **Actions:** `[ key ]` buttons with 3px corners; `is-primary` is the filled one. Links are underlined text; `↗` only marks links that leave the site.
- **Removed:** pill buttons, the `.:*~*:.` heading ornament, uppercase wide-tracked labels, the left stripe on case studies, the pulsing status dot (the dot stays, still).
