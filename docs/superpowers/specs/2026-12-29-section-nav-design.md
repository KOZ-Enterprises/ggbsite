# Shared Jump-To Section Navigation Design

**Date:** 2026-12-29
**Status:** Approved
**Scope:** `~/ggbsite`, `~/SiteEngine`, and 6 consumer sites (`TheHub`, `Headhunter`, `CycleWatch`, `Career Arc`, `ProtoLayout`, `Breakwater`). Excluded: `Permanence` (already has `pm-jump`) and `EndOfLine`.

## Intent and Why

Permanence introduced a sticky **Jump to** section navigation rail (`pm-jump`) that makes long pages effortless to scan and navigate: a right-hand rail on wide screens and a sticky dropdown bar on narrower screens, highlighting the active section as you scroll.

The goal is to make that navigation pattern a standard, integral part of `~/ggbsite` and `~/SiteEngine` so every multi-section page across `garygigabytes.com` and the 6 included internal sites shares one familiar, zero-maintenance design—instead of hand-authored TOCs or per-site copies.

## Goals, Non-Goals, and Anti-Goals

### Goals

- Build the generic component once in `~/ggbsite` (partial, Sass partial, and JS controller) with zero internal URLs or site lists, then inherit it into `~/SiteEngine` via `base/`.
- Apply it automatically on every page with 2 or more eligible section headings (Approach A: automatic everywhere, consistent across all 7 sites).
- Match Permanence's interaction and visual design:
  - Right-hand rail on wide screens (`> 1024px`) with uppercase mono `JUMP TO` label, subtle left rule, active item left accent bar + translucent tint, hover highlight, and internal vertical scroll if the list exceeds viewport height.
  - Sticky dropdown bar below the top navbar at `<= 1024px` (`respond-to(wide)`), showing the active section label with `▸` / `▾` indicator, opening/closing via click, `Escape`, focus-out, and outside click.
  - Live scroll-spy (`aria-current="location"`), end-of-page activation, short-section jump pinning, opening collapsed `<details>` ancestors on jump, smooth focus handoff, and automatic refresh on DOM/toggle/resize changes.
- Handle pages that already have a right-hand `.detail-side` column (such as `ggbsite` project and course pages, and ProtoLayout's `layout: project`) cleanly without double right columns.
- Respect every site's closed palette tokens automatically (`teal`, `sage`, `rose`, `signal`, and `drafting`).
- Provide simple, conflict-free opt-out and labeling hooks so homepages and app-style dashboards (for example, `index.html`, Headhunter) stay clean and Breakwater's existing `data-jump` buttons do not collide.

### Non-Goals

- Changing or replacing `Permanence`'s existing `pm-jump` implementation.
- Adding section navigation to `EndOfLine`.
- Adding a build-time Markdown TOC generator (the component runs progressively in the browser against rendered DOM so it works uniformly for Markdown posts, Liquid-assembled pages, and pre-rendered HTML like Career Arc and CycleWatch).
- Introducing nested sub-section (`h3`+) hierarchy in the rail. Top-level `h2` sections (plus explicit markers) match Permanence's clean single-level rail.

### Anti-Goals

- Creating a fourth breakpoint in `ggbsite` (must stay on `wide` 1024px, `nav` 860px, `mobile` 700px).
- Maintaining duplicate CSS/JS copies in `ggbsite` and `SiteEngine/theme/`.
- Leaking internal URLs, internal site names, or `encom:` config assumptions into `~/ggbsite`.
- Triggering duplicate `<nav aria-label="Jump to section">` landmarks in the DOM.
- Breaking `ggbsite`'s `script/dead-css.py`, `script/geometry.py`, `htmlproofer`, or `SiteEngine`'s strict-CSP and contract tests.

## Constraints

- **`~/ggbsite` CSS rules (`docs/css-architecture.md`):**
  - Closed 16-token palette (`_sass/_tokens.scss`). All colors and `rgba()` tints must resolve from those tokens.
  - Only three breakpoints via `respond-to(wide|nav|mobile)` at `1024px` / `860px` / `700px`; no bare `@media` queries in component partials.
  - `script/geometry.py --count` must return `0` (vertical `margin`/`padding`/`gap` on `{8, 16, 24, 32, 40, 48}`px, or `<= 6px` optical, or negative offset; no bare `px` `border-radius` without `// OPTICAL`).
  - `script/dead-css.py --count` must return `0` (any class added dynamically at runtime must be listed in `RUNTIME` if unused in static HTML).
- **`~/SiteEngine` rules (`AGENTS.md`):**
  - Strict CSP: no inline `style=` or `onclick=`, no external CDN assets.
  - `base/` submodule tracks `~/ggbsite` `main` (so `ggbsite` commits are finalized before updating `SiteEngine/base`).
  - `site-engine check && uvx ruff check && uv run pytest -v && node --test tests/js/*.test.mjs` must exit `0` with zero warnings.
  - Each consumer site uses its own documented build/test runner (`gg-site-launch/references/rollout.md`).
- **Existing attribute collision:** Breakwater already uses `data-jump` on timeline buttons (`Breakwater/site/_includes/ice-operations.html`, `operation-cost.js`). This component must **not** query `[data-jump]`.

## Approaches

1. **Build once in `ggbsite`, inherit in `SiteEngine` *(selected)***
   - Place the generic partial (`_includes/section-nav.html`), Sass partial (`_sass/_section-nav.scss`), and JS module (`assets/js/section-nav.js`) in `~/ggbsite`.
   - Advance `SiteEngine/base`, register `"section-nav"` in `BASE_PARTIALS` and `"assets/js/section-nav.js"` in `BASE_THEME_FILES`, include the partial in `SiteEngine/theme/_layouts/default.html` and `lesson.html`, and load `section-nav.js` from both `ggbsite/_includes/head.html` and `SiteEngine/theme/_includes/head.html`.
   - *Trade-off:* Single source of truth and identical behavior across all 7 sites. Because `ggbsite` allows only three breakpoints, the outer rail switches at `1024px` (`wide`) instead of Permanence's `1200px`, leaving a ~735px content column at `1025px–1199px` (comfortable reading measure).

2. **Separate copies in `SiteEngine/theme/` and `~/ggbsite`**
   - Maintain a `1200px` version in `SiteEngine/theme/` and a `1024px` version in `~/ggbsite`.
   - *Trade-off:* Decouples the two repos, but duplicates markup, CSS, and JS that will drift over time. Rejected.

3. **Shared code in `ggbsite`, opt-in per site via `features: [section_nav]`**
   - Same single source of truth, but each consumer adds `features: [section_nav]` in `_config.yml`.
   - *Trade-off:* Safer gradual rollout, but adds per-site config boilerplate and conflicts with making the menu an automatic, consistent part of every site. Rejected.

## Architecture and Behavior

### 1. Markup (`ggbsite/_includes/section-nav.html`)

Single `<nav>` rendered **once** as the first child inside `<main id="main">` unless opted out via page front matter (`page.section_nav == false`):

```html
{%- unless page.section_nav == false -%}
<nav class="section-nav" aria-label="Jump to section" hidden>
    <span class="section-nav-label">Jump to</span>
    <button type="button" class="section-nav-toggle" aria-controls="section-nav-list" aria-expanded="false"></button>
    <div id="section-nav-list" class="section-nav-list"></div>
</nav>
{%- endunless -%}
```

- Uses explicit class names (`.section-nav`, `.section-nav-label`, `.section-nav-toggle`, `.section-nav-list`) so `ggbsite` CSS stays clean and avoids bare element selectors interfering with consumer CSS.
- Starts `hidden` so pages with `< 2` sections (or JS disabled) render unchanged with zero layout shift.
- Rendered by:
  - `ggbsite/_layouts/default.html` (covers `ggbsite` pages, `post.html`, `project.html`, `course.html`, `tag.html`, plus consumer layouts inheriting `default.html`, including Career Arc's `career-arc.html` and `career-story.html`).
  - `SiteEngine/theme/_layouts/default.html` (overrides `ggbsite`'s `default.html` for internal sites).
  - `SiteEngine/theme/_layouts/lesson.html` (standalone layout used by TheHub's lessons and research library).

### 2. Section Discovery and Opt-Out Contract

To stay consistent across all 7 sites without hand-tagging every page:

- **Opt-out hooks:**
  - Page level: `section_nav: false` in front matter (omits the `<nav>` completely).
  - Container/DOM level: `data-section-nav="off"` on `#main` (disables initialization even when the `<nav>` element exists, useful for dynamic views or pre-rendered pages).
  - Element level: `data-section-nav-ignore` on any heading (or inside an ancestor with `data-section-nav-ignore`) excludes that heading from the list.
- **Explicit marker (safe across all sites):**
  - `[data-section-nav-label]` (never `data-jump`). Its attribute value overrides the heading text in the rail.
- **Automatic heading selector:**
  - Collect `main.querySelectorAll('[data-section-nav-label], .page-body h2, h2')` in DOM order, deduplicated by element.
  - Exclude any target that matches:
    - Inside a collapsed `<details:not([open])>` (same rule as Permanence — wait: exclude when `target.parentElement?.closest('details:not([open])')`).
    - Hidden / zero client rects (`!target.getClientRects().length`).
    - Inside `[data-section-nav-ignore]` or carrying `data-section-nav-ignore`.
    - Inside card/hero/modal/dialog/menu chrome: `.feature-hero`, `.card`, `.wide-card`, `.modal`, `[role="dialog"]`, `.section-nav`, `aside.detail-side`.
    - Carrying `.feature-hero-title` or `.card-title`.
    - Empty trimmed text (`textContent.trim() === ""`).
- **Heading label cleanup:**
  - Use `target.dataset.sectionNavLabel` when present; otherwise `target.innerText.trim()` (or `textContent.trim()` fallback for non-layout test DOMs) collapsed for internal whitespace/newlines.
  - Show `<nav>` only when `sections.length >= 2`.
- **Dynamic updates:**
  - Observe `main` with `ResizeObserver` (updates highlight) and `MutationObserver` (subtree: false or throttled `childList` on `main` / `main.querySelector('.page-body')`? Better: observe `toggle` events in capture phase, `viewmodechange` / custom `sectionnav:refresh` event, and a `MutationObserver` on `#main` guarded against self-mutation so dynamically rendered content like CycleWatch/Breakwater refreshes automatically without infinite loops).

### 3. Placement: Open Pages vs. Existing `.detail-side` Sidebars

Two layouts exist across the 7 sites, and both get a single `<nav class="section-nav">` landmark:

- **Open (single-column) pages** (posts, About, Privacy, archives, Breakwater reports/topics, TheHub lessons/lists, CycleWatch, Career Arc):
  - **`> 1024px` (desktop):** Floated sticky rail outside `#main`'s right edge, matching Permanence:
    - `#main:has(> .section-nav:not([hidden]))` expands cleanly to `width: 96%; max-width: 1456px; padding-right: 248px; box-sizing: border-box;`.
    - **TheHub lesson measure *(builder-check call)*:** `SiteEngine/theme/_sass/_lesson.scss` sets `.lesson #main.reading { max-width: 80ch; }` at specificity `(1,2,0)`, which would otherwise beat `#main:has(...)` and shrink prose by `248px`. Override `.lesson #main.reading:has(> .section-nav:not([hidden]))` on desktop (`> 1024px`) to `max-width: calc(80ch + 248px)` so the rail floats beside an intact `80ch` reading column.
    - **Career Arc story margins *(builder-check call)*:** In `~/vault/career/journey/site/css/career.css`, drop `.ch-art.wide`'s `-120px` horizontal bleed margins and keep `.note` asides inline whenever `#main:has(> .section-nav:not([hidden]))` is active so wide figures and future margin notes cannot collide with the right rail.
    - `.section-nav` floats right with `width: 212px; margin-right: -240px; position: sticky; top: calc(var(--section-nav-top, 87px) + 24px);`.
    - At `1025px` viewport: `96%` = `984px`, minus `248px` = `736px` content width (comfortable reading width, no horizontal overflow, zero 4th breakpoint).
  - **`<= 1024px` (`respond-to(wide)`):** Sticky bar directly beneath `#nav` (`top: var(--section-nav-top, 87px)` on tablet, `var(--section-nav-top, 69px)` on mobile) with collapsible dropdown list (`max-height: calc(100dvh - var(--section-nav-top, 87px) - 72px); overflow-y: auto; overscroll-behavior: contain`).
- **Two-column detail pages with an explicit top-level sidebar *(builder-check call)*:**
  - Only relocate `<nav class="section-nav">` into a sidebar when the layout explicitly marks it with `data-section-nav-slot="side"` on `<aside class="detail-side">` (applied in `ggbsite/_layouts/project.html` and `ggbsite/_layouts/course.html`, which ProtoLayout's `layout: project` also inherits). Do **not** blindly match every `.detail-side`—Breakwater's `topic.html` nests `.detail-side` inside a collapsed `<details>` on ICE and below the full report on HSR, so Breakwater reports stay on the open-page floated rail.
  - **`> 1024px` (desktop):** `section-nav.js` moves the single `<nav class="section-nav">` node into the top of `[data-section-nav-slot="side"]` (styled via `[data-section-nav-slot="side"] > .section-nav`, requiring no extra runtime class). That sidebar becomes `position: sticky; top: calc(var(--section-nav-top, 87px) + 24px); max-height: calc(100dvh - var(--section-nav-top, 87px) - 48px); overflow-y: auto;` so the Jump-to card and Tech Stack/Resources stay accessible without creating a second right column.
  - **`<= 1024px` (`respond-to(wide)`):** When `matchMedia('(min-width: 1025px)')` is false, `section-nav.js` restores the `<nav>` to its original top-of-`#main` placeholder slot (remembered via a comment anchor or reference to `originalParent` / `originalNextSibling`) so mobile/tablet users still get the sticky dropdown bar at the top of the page.

### 4. Scroll-Spy, Offsets, and Accessibility (`assets/js/section-nav.js`)

- Export `init(root)` and helper functions (`collectTargets`, `labelForTarget`, `computeActiveIndex`) as an ES module matching `SiteEngine/theme/assets/js/nav-menus.js` style, auto-running when `typeof window !== 'undefined'`.
- Wait: `ggbsite/_includes/head.html` loads `<script src="/assets/js/scripts.js" defer></script>`; load `<script type="module" src="{{ '/assets/js/section-nav.js' | relative_url }}"></script>` in both `ggbsite/_includes/head.html` and `SiteEngine/theme/_includes/head.html` (modules are deferred by spec and strict-CSP clean).
- Dynamically measure `#nav`'s height (`header.getBoundingClientRect().height`) and set `--section-nav-top` on `document.documentElement` (rounded to integer `px`) on init and resize. This handles navbars whose height varies across sites without hardcoding per-site offsets.
- Update `scroll-margin-top` in CSS using `var(--section-nav-top, 87px)` (+ dropdown height on `<= 1024px`, + `$space-2` breathing room) so jumped-to headings never hide beneath the sticky navbar or dropdown bar.
- Preserve Permanence's interaction polish:
  - Pin `jump = { target, y: window.scrollY }` when clicking a rail item so short sections near the bottom stay highlighted after jumping.
  - Treat reaching bottom of document (`scrollY + innerHeight >= scrollHeight - 1`) as activating the last section.
  - If a jumped-to target is a `<details>` element, set `target.open = true`.
  - Move focus cleanly to `summary` (if `<details>`) or target (`tabIndex = -1` if unfocusable) with `{ preventScroll: true }`, then scroll into view respecting `prefers-reduced-motion` (use `behavior: 'instant'` when reduced motion or matching Permanence).
  - Dropdown keyboard UX: `Escape` closes and returns focus to `.section-nav-toggle`; `focusout` outside `<nav>` closes; document click outside `<nav>` closes; opening scrolls active item into view inside `.section-nav-list` and focuses it.
  - Keep `section-nav-list` active styling: `aria-current="location"` with left inset bar (`box-shadow: inset 3px 0 $c-accent`) and translucent accent fill (`rgba($c-accent, 0.1)`).
  - Style buttons/toggle with `$font-display`, label with `$font-mono`, closed palette tokens only (`$c-bg`, `$c-surface`, `$c-border`, `$c-accent`, `$c-ink`, `$c-body`, `$c-muted`).
  - Vertical padding/margins strictly on `$space-1` (8px), `$space-2` (16px), `$space-3` (24px), or `<= 6px` optical (`6px` vertical button padding passes `geometry.py` while matching Permanence's compact `7px` density!).

### 5. Per-Site Rollout & Expected Opt-Outs

After `ggbsite` ships and `SiteEngine` advances `base/`:

| Site | Repo | Expected Behavior | Opt-outs / Adjustments |
| --- | --- | --- | --- |
| **Gary Gigabytes** | `~/ggbsite` | Posts, About, Privacy, Archives (by year), Projects & Courses (in sticky `.detail-side`) | `section_nav: false` on `index.html` (homepage); verify `projects.html`, `csumb.html`, `flowchart.html` |
| **TheHub** | `~/TheHub` | Lessons/research pages (`lesson.html`), Posts, Projects, Logs (by year), Sections | `section_nav: false` on `overlay/index.html` (homepage); verify `services.html` |
| **Breakwater** | `~/Breakwater` | HSR & ICE long reports (open-page floated rail), Topics, Posts (by year) | Replace ICE's `.bw-ice-questions` bar (`_layouts/topic.html` plus any unused CSS/tests) with the shared Jump-to rail; add concise `data-section-nav-label` overrides on long sentence-length ICE headings; zero conflict with existing `data-jump` buttons; `section_nav: false` on `index.html` if headings aren't useful as a rail |
| **ProtoLayout** | `~/ProtoLayout` | Build posts, `layout: project` (in sticky `[data-section-nav-slot="side"]`), Archives | `section_nav: false` on `index.html` / `projects.html` if < 2 meaningful sections |
| **CycleWatch** | `~/CycleWatch` | `Usage`, `Credits`, `Subscription quota` | Verify dynamic render refresh (`sectionnav:refresh` or `MutationObserver`) works and doesn't crowd tables at `1025px–1200px` |
| **Career Arc** | `~/vault/career/journey` | `career-arc.html` (6 sections) & `career-story.html` (7 chapters), both using `layout: default` | Adjust `site/css/career.css` so `.ch-art.wide` drops negative horizontal margins and `.note` stays inline when the rail is active; check `Chapter N` inline span formatting in rail labels |
| **Headhunter** | `~/Headhunter` | Interactive job-scan review app | Add `section_nav: false` if the review UI has no reading sections (keep consistent opt-out rather than showing an awkward rail on an app screen) |
| **Permanence** | `~/Permanence` | **Excluded** | Untouched |
| **EndOfLine** | `~/EndOfLine` | **Excluded** | Untouched |

## Left to the Builder

- Exact CSS class structure inside `_section-nav.scss` (e.g., whether to nest `.section-nav-item` vs styling `.section-nav-list button`) so long as `dead-css.py --count` is `0` and `geometry.py --count` is `0`.
- Exact whitespace normalization for `h2` elements containing badge/number spans (for example, Career Arc's `<h2><span class="n">Chapter 1</span>I was pretty sure...</h2>` — inserting a space or separator if `innerText` concatenates two adjacent spans without whitespace).
- Debouncing/scheduling of `MutationObserver` callbacks (for example, `requestAnimationFrame`) to avoid excessive reflows on interactive pages.
- Exact `SiteEngine` unit test coverage (`tests/js/section-nav.test.mjs`, `tests/test_palettes.py`, `tests/test_theme_css.py`, `tests/test_templates.py`, `tests/test_assemble.py`).
- Final verification of `index.html`, `projects.html`, `csumb.html`, `services.html`, and `flowchart.html` during the browser visual pass (opting out any listing/index page where the rail feels visually redundant).

## Verification Plan

1. **`~/ggbsite`:**
   - `bundle exec jekyll build`
   - `bundle exec htmlproofer ./_site --disable-external`
   - `python3 script/dead-css.py --count` → `0`
   - `python3 script/geometry.py --count` → `0`
   - Verify no bare `@media` queries in `_sass/` outside `_tokens.scss`.
   - Browser check at desktop (`1440px`, `1100px`), nav/wide (`900px`, `768px`), and mobile (`390px`) on Home, Post, Project, Course, About, Privacy, Archives.
2. **`~/SiteEngine`:**
   - `site-engine check && uvx ruff check && uv run pytest -v && node --test tests/js/*.test.mjs`
3. **All 6 consumer sites:**
   - Rebuild & test each using its documented runner in `gg-site-launch/references/rollout.md`.
   - `node ~/.claude/skills/gg-site-qa/scripts/audit_site.mjs --all` (confirm `<= 1px` header/brand drift, `0` console/HTTP errors, `0` horizontal overflow).
   - Spot-check rendered Jump-to rail and sticky dropdown in browser across TheHub (lesson + logs), Breakwater (long report + `data-jump` buttons unaffected), CycleWatch, Career Arc (`career-story.html` + `career-arc.html`), ProtoLayout (project page), and Headhunter (clean opt-out).
