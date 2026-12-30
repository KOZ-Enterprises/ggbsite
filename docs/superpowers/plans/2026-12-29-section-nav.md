# Shared Jump-To Section Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single shared, scroll-tracking Jump-to section navigation component in `~/ggbsite`, inherit it into `~/SiteEngine`, and roll it out consistently across `garygigabytes.com` and the 6 included internal sites (`TheHub`, `Headhunter`, `CycleWatch`, `Career Arc`, `ProtoLayout`, `Breakwater`), leaving `Permanence` and `EndOfLine` untouched.

**Architecture:** Place the generic Liquid partial (`_includes/section-nav.html`), Sass partial (`_sass/_section-nav.scss`), and ES module controller (`assets/js/section-nav.js`) in `~/ggbsite`, built on the closed 16-token palette, 8px vertical spacing scale, and 3 breakpoints (`wide` 1024px / `nav` 860px / `mobile` 700px). Advance `SiteEngine/base`, wire the partial and module into SiteEngine's layouts, stylesheet manifest, and test suite, then apply site-specific adjustments (Breakwater ICE `.bw-ice-questions` replacement, Career Arc `career.css` margin/note guards, homepage/app opt-outs) and verify across all repos plus `gg-site-qa`.

**Tech Stack:** Jekyll 4.3, Dart Sass (`@use`), Vanilla ES Modules (`assets/js/section-nav.js`), Node.js `node:test`, Python `pytest` / `ruff`, Ruby Liquid template tests, Playwright/Node `gg-site-qa`.

**Spec:** `/home/flynn/ggbsite/docs/superpowers/specs/2026-12-29-section-nav-design.md`

## Global Constraints

- Closed 16-token palette in `ggbsite/_sass/_tokens.scss` (no raw hex literals; all tints via `rgba($c-accent, ...)`).
- Three breakpoints only via `respond-to(wide|nav|mobile)` at `1024px` / `860px` / `700px`; zero bare `@media` in `ggbsite/_sass/` outside `_tokens.scss`, and only `test_theme_css.py`'s `allowed_media` in `SiteEngine/theme/_sass/`.
- `ggbsite` lint gates: `python3 script/dead-css.py --count` = `0`, `python3 script/geometry.py --count` = `0` (vertical `margin`/`padding`/`gap` on `{8, 16, 24, 32, 40, 48}`px, or `<= 6px` optical, or negative offset; no bare px `border-radius` without `// OPTICAL`), `bundle exec htmlproofer ./_site --disable-external --allow-hash-href --assume-extension`.
- Zero internal URLs, site lists, or `encom:` assumptions in `~/ggbsite`.
- Strict CSP in `SiteEngine` (no inline `onclick=` or `style=`, no external CDN URLs, no symlinks in assembly sources, no `box-shadow` in `SiteEngine/theme/_sass/`).
- Never query `[data-jump]` (conflicts with Breakwater timeline buttons).
- Single `<nav class="section-nav" aria-label="Jump to section">` landmark per page (never duplicate).
- Use each consumer repo's documented runner (never `uv run pytest` inside `CycleWatch` or `Headhunter`); zero symlinks and `0775`/`0664` perms in `~/vault/career/journey/build/site/`.
- Leave `~/Permanence` and `~/EndOfLine` completely untouched.

## Review Focus

1. **Inline badge/number spans inside `<h2>` without whitespace** (e.g., Career Arc `<h2><span class="n">Chapter 1</span>I was pretty sure...</h2>`) concatenating into `"Chapter 1I was..."` — `labelForTarget()` must insert single-space separation across element/text boundaries when neither side has boundary whitespace. (Pinned in Task 1: `labelForTarget inserts space between adjacent inline spans`.)
2. **Self-mutating `MutationObserver` infinite loop** — `section-nav.js` populates `#section-nav-list` and relocates `<nav>` inside `#main`; the observer must ignore mutations originating inside `.section-nav` or caused by its own slot relocation so it never recurses infinitely. (Pinned in Task 1: `MutationObserver ignores self-mutations inside section-nav and slot relocation`.)
3. **Breakwater `[data-jump]` + collapsed `<details>` + unslotted `.detail-side` collisions** — `collectTargets()` must ignore `[data-jump]` elements, exclude headings inside `details:not([open])`, and `init()` must never relocate `<nav>` into a `.detail-side` lacking `data-section-nav-slot="side"`. (Pinned in Task 1: `collectTargets ignores data-jump, closed details, and chrome headings` and `init does not relocate into detail-side without data-section-nav-slot`.)
4. **Sidebar relocation round-trip & stale dropdown state across `1024px` resize** — opening the sticky dropdown at `<= 1024px`, resizing to `> 1024px` (moving `<nav>` into `[data-section-nav-slot="side"]`), and resizing back to `<= 1024px` must restore `<nav>` to its exact original top-of-`#main` position, reset `aria-expanded="false"`, and preserve active section highlighting with a single `<nav>` landmark. (Pinned in Task 1: `relocates to slotted sidebar above 1024px and restores with reset state below 1024px`.)
5. **Short tail sections sharing max `scrollY` + 0/1-heading & `data-section-nav="off"` pages** — clicking the penultimate short section near the bottom must keep it highlighted (`jump` pin) until scroll changes; pages with 0–1 eligible headings or `data-section-nav="off"` must keep `<nav hidden>` and never throw when `current` is `null`. (Pinned in Task 1: `jump pin holds short tail section until scroll changes` and `hides nav and skips errors on 0-1 headings or data-section-nav=off`.)

---

### Task 1: Shared Section-Nav JS Controller & Unit Tests

**Files:**
- Create: `/home/flynn/ggbsite/assets/js/section-nav.js`
- Create: `/home/flynn/SiteEngine/tests/js/section-nav.test.mjs`
- Create: `/home/flynn/SiteEngine/tests/test_section_nav.py`

**Interfaces:**
- Consumes: DOM structure from Task 2 (`#nav`, `#main`, `<nav class="section-nav" hidden>` containing `.section-nav-toggle` and `#section-nav-list`, optional `[data-section-nav-slot="side"]`, optional `data-section-nav="off"`, optional `data-section-nav-ignore`, optional `data-section-nav-label`).
- Produces: ES module exports from `assets/js/section-nav.js`:
  - `labelForTarget(el)` → `string`: returns trimmed `el.dataset.sectionNavLabel` when non-empty; otherwise walks `el.childNodes` joining text/element segments with a single space whenever neither side has boundary whitespace, and collapses all internal whitespace to single spaces.
  - `collectTargets(main)` → `Element[]`: queries `[data-section-nav-label], .page-body h2, h2` inside `main` in DOM order, deduplicated, filtering out: inside `details:not([open])` (`el.parentElement?.closest('details:not([open])')`), `!el.getClientRects().length`, carrying or inside `[data-section-nav-ignore]`, inside `.feature-hero, .card, .wide-card, .modal, [role="dialog"], .section-nav, aside.detail-side`, matching `.feature-hero-title, .card-title`, or empty `labelForTarget(el)`. Never queries `[data-jump]`.
  - `computeActiveIndex(tops, threshold, atEnd)` → `number`: returns `-1` if `tops.length === 0`, `tops.length - 1` if `atEnd`, else the last index where `tops[i] <= threshold`, defaulting to `0`.
  - `init(root)` → `{ refresh, destroy } | null`: returns `null` when `#main` or `.section-nav` is missing or `main.dataset.sectionNav === 'off'` (ensuring `nav.hidden = true`). Otherwise:
    - Measures `#nav` height (`Math.round(header.getBoundingClientRect().height)`) and writes `--section-nav-top` on `root.documentElement` on init and resize.
    - Populates `#section-nav-list` with `<button type="button">` items (no inline handlers), toggles `nav.hidden = sections.length < 2`, tracks `aria-current="location"` and `.section-nav-toggle` text, reveals active button inside scrollable list, pins `jump = { target, y: win.scrollY }` on click (clearing only when `win.scrollY !== jump.y`), auto-opens `<details>` targets, focuses `summary` or target (`tabIndex = -1` if `< 0`) with `{ preventScroll: true }`, and calls `scrollIntoView({ block: 'start', behavior: 'instant' })`.
    - Handles dropdown click toggle (focusing active item when opened), `Escape` closing + focus restore to `.section-nav-toggle`, `focusout` outside `<nav>`, and document click outside `<nav>`.
    - Checks `matchMedia('(min-width: 1025px)')` and only relocates `<nav>` into `[data-section-nav-slot="side"]` (first child) when that explicit attribute exists; remembers original position via anchor reference so resizing back to `<= 1024px` restores `<nav>` to its exact top-of-`#main` slot and resets `aria-expanded="false"`.
    - Refreshes on capture-phase `toggle` events on `#main`, `viewmodechange` and `sectionnav:refresh` events on `root`, `ResizeObserver` on `#main`, and a `MutationObserver` on `#main` that ignores mutations inside `.section-nav` and ignores its own slot relocation (disconnecting/reconnecting around moves or tracking an internal relocating flag).
    - Auto-runs `init(window.document)` when `typeof window !== 'undefined'`.

- [ ] **Step 1: Write failing JS unit tests and Python bridge test**

Create `/home/flynn/SiteEngine/tests/js/section-nav.test.mjs` following the fixture pattern in `SiteEngine/tests/js/nav-menus.test.mjs` and importing via:

```javascript
const moduleUrl = process.env.SECTION_NAV_PATH
    ? pathToFileURL(process.env.SECTION_NAV_PATH).href
    : new URL('../../base/assets/js/section-nav.js', import.meta.url).href;
const { collectTargets, computeActiveIndex, init, labelForTarget } = await import(moduleUrl);
```

Include tests with exact assertions for:
- `labelForTarget inserts space between adjacent inline spans`: `<h2><span class="n">Chapter 1</span>I was pretty sure</h2>` → `"Chapter 1 I was pretty sure"`; explicit `dataset.sectionNavLabel = "Warehouse purchases"` overrides heading text.
- `collectTargets ignores data-jump, closed details, and chrome headings`: excludes `[data-jump]` button, `h2` inside `details:not([open])`, `h2` with `data-section-nav-ignore`, `h2` inside `.feature-hero` / `.card` / `.wide-card` / `.modal` / `[role="dialog"]` / `.section-nav` / `aside.detail-side`, `.feature-hero-title`, `.card-title`, hidden (`getClientRects() === []`), and empty headings; keeps visible `.page-body h2`, top-level `h2`, and `[data-section-nav-label]`; deduplicates elements matching multiple selectors.
- `computeActiveIndex handles empty, threshold, default 0, and atEnd`: `([], 100, false) === -1`, `([50, 200, 400], 100, false) === 0`, `([50, 200, 400], 250, false) === 1`, `([50, 200, 400], 10, false) === 0`, `([50, 200, 400], 10, true) === 2`.
- `init hides nav and skips errors on 0-1 headings or data-section-nav=off`: verifies `nav.hidden === true`, toggle click / `Escape` do not throw when `current === null`, and `data-section-nav="off"` returns `null` with `nav.hidden === true`.
- `init sets --section-nav-top from #nav height and updates active section on scroll`: mocks `#nav` height `92` → `"92px"`, scroll past second heading updates `aria-current="location"` and `toggle.textContent`.
- `jump pin holds short tail section until scroll changes`: clicks penultimate button when `scrollY` stays at max bottom; verifies penultimate remains `aria-current="location"`, then changing `scrollY` clears pin and updates to last section.
- `click opens closed details target and restores focus on Escape`: verifies `details.open === true`, focus lands on `summary`, and dropdown `Escape` sets `aria-expanded="false"` and focuses `.section-nav-toggle`.
- `init does not relocate into detail-side without data-section-nav-slot`: at `(min-width: 1025px)` with plain `aside.detail-side`, `<nav>` stays under `#main`.
- `relocates to slotted sidebar above 1024px and restores with reset state below 1024px`: starts at `<= 1024px`, opens dropdown (`aria-expanded="true"`), fires `matchMedia` change to `true` → `<nav>` moves to first child of `[data-section-nav-slot="side"]` and `aria-expanded === 'false'`; fires change back to `false` → `<nav>` returns to original position directly before its original next sibling in `#main`, `aria-expanded === 'false'`, single `<nav>` landmark, active button still highlighted.
- `MutationObserver ignores self-mutations inside section-nav and slot relocation`: emits synthetic mutation records targeting `#section-nav-list` and `<nav>` move; verifies `refresh` is not triggered recursively (bounded call count).

Create `/home/flynn/SiteEngine/tests/test_section_nav.py` mirroring `tests/test_nav_menus.py` (running `node --test tests/js/section-nav.test.mjs`).

- [ ] **Step 2: Run JS test suite to verify it fails**

Run: `SECTION_NAV_PATH=/home/flynn/ggbsite/assets/js/section-nav.js node --test /home/flynn/SiteEngine/tests/js/section-nav.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `section-nav.js`).

- [ ] **Step 3: Implement `/home/flynn/ggbsite/assets/js/section-nav.js`**

Export `labelForTarget`, `collectTargets`, `computeActiveIndex`, and `init` matching the Interfaces block above. Keep code CSP-clean (no inline styles/handlers, no `innerHTML`), avoid querying `[data-jump]`, guard optional browser APIs (`ResizeObserver`, `MutationObserver`, `matchMedia`) gracefully for test DOMs, and auto-call `init(window.document)` only when `typeof window !== 'undefined'`.

- [ ] **Step 4: Run JS test suite to verify it passes**

Run: `SECTION_NAV_PATH=/home/flynn/ggbsite/assets/js/section-nav.js node --test /home/flynn/SiteEngine/tests/js/section-nav.test.mjs`
Expected: PASS (all tests green, 0 failures).

- [ ] **Step 5: Commit `assets/js/section-nav.js` in `~/ggbsite`**

(Leave `SiteEngine/tests/js/section-nav.test.mjs` and `SiteEngine/tests/test_section_nav.py` uncommitted until Task 3 advances `SiteEngine/base`.)

```bash
git -C /home/flynn/ggbsite add -- assets/js/section-nav.js
git -C /home/flynn/ggbsite commit -m "feat: add shared section-nav scroll-spy controller" -- assets/js/section-nav.js
```

---

### Task 2: `ggbsite` Partial, Stylesheet, Layouts, and Opt-Out

**Files:**
- Create: `/home/flynn/ggbsite/_includes/section-nav.html`
- Create: `/home/flynn/ggbsite/_sass/_section-nav.scss`
- Modify: `/home/flynn/ggbsite/assets/css/styles.scss`
- Modify: `/home/flynn/ggbsite/_layouts/default.html`
- Modify: `/home/flynn/ggbsite/_includes/head.html`
- Modify: `/home/flynn/ggbsite/_layouts/project.html`
- Modify: `/home/flynn/ggbsite/_layouts/course.html`
- Modify: `/home/flynn/ggbsite/index.html`
- Modify: `/home/flynn/ggbsite/docs/css-architecture.md`

**Interfaces:**
- Consumes: `assets/js/section-nav.js` (Task 1), closed tokens and `respond-to()` from `_sass/_tokens.scss`.
- Produces: `_includes/section-nav.html` (inherited by `SiteEngine`), `_sass/_section-nav.scss` (imported before `utilities`), explicit `data-section-nav-slot="side"` on `project.html` and `course.html`.

- [ ] **Step 1: Create `/home/flynn/ggbsite/_includes/section-nav.html`**

```html
{%- unless page.section_nav == false -%}
<nav class="section-nav" aria-label="Jump to section" hidden>
    <span class="section-nav-label">Jump to</span>
    <button type="button" class="section-nav-toggle" aria-controls="section-nav-list" aria-expanded="false"></button>
    <div id="section-nav-list" class="section-nav-list"></div>
</nav>
{%- endunless -%}
```

- [ ] **Step 2: Create `/home/flynn/ggbsite/_sass/_section-nav.scss`**

Rules (strictly using tokens from `_tokens.scss`, zero bare `@media`, zero raw hex literals, zero `box-shadow` so `SiteEngine` tests stay green too, vertical spacing only on `{8, 16, 24, 32, 40, 48}`px or `<= 6px` optical):
- Desktop default (`> 1024px`):
  - `#main:has(> .section-nav:not([hidden]))`: `box-sizing: border-box; width: 96%; max-width: 1456px; padding-right: 248px;`.
  - `.section-nav`: `position: sticky; z-index: 20; float: right; width: 212px; margin-right: -240px; top: calc(var(--section-nav-top, 87px) + 24px); background: $c-bg;`.
  - `.section-nav-label`: `display: block; margin: 0 0 $space-1 12px; color: $c-muted; font-family: $font-mono; font-size: 12px; line-height: 1.5; text-transform: uppercase; letter-spacing: 1.4px;`.
  - `.section-nav-toggle`: `display: none; width: 100%; border: 0; border-bottom: 1px solid $c-border; background: $c-surface; color: $c-accent; text-align: left; padding: $space-1 12px; cursor: pointer; font-family: $font-display; font-size: 14px; font-weight: 500; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` with `::before { content: "\25B8"; margin-right: 8px; }` and `[aria-expanded="true"]::before { content: "\25BE"; }`.
  - `.section-nav-list`: `overflow-y: auto; overscroll-behavior: contain; max-height: calc(100dvh - var(--section-nav-top, 87px) - 72px); background: $c-bg; border-left: 1px solid $c-border;`.
  - `.section-nav-list button`: `display: block; width: 100%; border: 0; border-left: 3px solid transparent; background: transparent; text-align: left; color: $c-body; padding: 6px 12px; cursor: pointer; font-family: $font-display; font-size: 14px; font-weight: 500; line-height: 1.4; overflow-wrap: anywhere;`, `:hover { color: $c-ink; background: $c-surface; }`, `:focus-visible { outline: 2px solid $c-accent; outline-offset: -2px; }`, `[aria-current] { border-left-color: $c-accent; color: $c-ink; background: rgba($c-accent, 0.1); }`.
  - Note: using `border-left: 3px solid transparent` → `$c-accent` matches Permanence's 3px inset bar while keeping `box-shadow` absent (compatible with flat styling checks).
  - Slotted sidebar (`[data-section-nav-slot="side"]`):
    - `[data-section-nav-slot="side"]:has(> .section-nav:not([hidden]))`: `position: sticky; top: calc(var(--section-nav-top, 87px) + 24px); max-height: calc(100dvh - var(--section-nav-top, 87px) - 48px); overflow-y: auto;` (reset to `position: static; max-height: none; overflow: visible;` inside `@include respond-to(wide)`).
    - `[data-section-nav-slot="side"] > .section-nav`: `position: static; float: none; width: auto; margin-right: 0; background: $c-surface; border: 1px solid $c-border; border-radius: $radius-surface; padding: $space-2;` with `.section-nav-list { border-left: 1px solid $c-border; background: transparent; max-height: none; overflow: visible; }` and `.section-nav-label { margin-left: 0; }`.
  - Scroll margin on targets: `#main:has(> .section-nav:not([hidden])) :is([data-section-nav-label], .page-body h2, h2) { scroll-margin-top: calc(var(--section-nav-top, 87px) + 24px); }`.
- Inside `@include respond-to(wide)` (`<= 1024px`):
  - Reset `#main:has(> .section-nav:not([hidden]))` width/max-width/padding-right back to base (`width: 90%; max-width: 1200px; padding-right: $space-1;`).
  - `.section-nav`: `float: none; width: auto; margin-right: 0; top: var(--section-nav-top, 87px);`.
  - `.section-nav-label`: `display: none;`.
  - `.section-nav-toggle`: `display: block;`.
  - `.section-nav-toggle[aria-expanded="false"] + .section-nav-list`: `display: none;`.
  - `.section-nav-list`: `position: absolute; width: 100%; box-sizing: border-box; border: 1px solid $c-border;`.
  - `.section-nav-list button`: `padding: $space-1 12px;`.
  - Target `scroll-margin-top: calc(var(--section-nav-top, 87px) + 56px);`.
- Inside `@include respond-to(mobile)` (`<= 700px`):
  - Reset `#main:has(> .section-nav:not([hidden]))` to match `_base.scss` (`width: auto; padding: $space-3 20px;`).
  - `.section-nav`: `top: var(--section-nav-top, 69px);`.
  - Target `scroll-margin-top: calc(var(--section-nav-top, 69px) + 56px);`.
- Note for `script/dead-css.py`: every class selector defined in `_section-nav.scss` (`.section-nav`, `.section-nav-label`, `.section-nav-toggle`, `.section-nav-list`) appears in the static HTML emitted by `_includes/section-nav.html` (zero `RUNTIME` exemptions needed!).

- [ ] **Step 3: Wire partial, module, stylesheet, sidebar slots, homepage opt-out, and CSS docs**

- `assets/css/styles.scss`: insert `@use "section-nav";` immediately before `@use "utilities";`.
- `_layouts/default.html`: insert `{% include section-nav.html %}` as the first line inside `<main id="main" class="main-content">`.
- `_includes/head.html`: insert `<script type="module" src="{{ '/assets/js/section-nav.js' | relative_url }}"></script>` right after `<script src="{{ '/assets/js/scripts.js' | relative_url }}" defer></script>`.
- `_layouts/project.html` & `_layouts/course.html`: change `<aside class="detail-side">` to `<aside class="detail-side" data-section-nav-slot="side">`.
- `index.html`: add `section_nav: false` to front matter.
- `docs/css-architecture.md`: add a `_section-nav.scss` row right before `_utilities.scss` in the partials table.

- [ ] **Step 4: Run `ggbsite` build and all lint gates**

Run:
```bash
cd /home/flynn/ggbsite \
  && bundle exec jekyll build \
  && test "$(python3 script/dead-css.py --count)" -eq 0 \
  && test "$(python3 script/geometry.py --count)" -eq 0 \
  && test -z "$(grep -rn '@media' _sass/ | grep -v _tokens.scss)" \
  && bundle exec htmlproofer ./_site --disable-external --allow-hash-href --assume-extension \
  && ! grep -q 'class="section-nav"' _site/index.html \
  && grep -q 'class="section-nav"' _site/about/index.html \
  && grep -q 'data-section-nav-slot="side"' _site/projects/ggswarm/index.html
```
Expected: all checks exit `0`, dead CSS count = `0`, geometry violations = `0`, zero bare `@media`, `index.html` omits `.section-nav`, `about` and `ggswarm` include it.

- [ ] **Step 5: Commit in `~/ggbsite`**

```bash
git -C /home/flynn/ggbsite add -- _includes/section-nav.html _sass/_section-nav.scss assets/css/styles.scss _layouts/default.html _includes/head.html _layouts/project.html _layouts/course.html index.html docs/css-architecture.md
git -C /home/flynn/ggbsite commit -m "feat: add shared jump-to section navigation to ggbsite"
```

---

### Task 3: `SiteEngine` Integration, Lesson Measure Guard, Print Hide & Engine Tests

**Files:**
- Submodule update: `/home/flynn/SiteEngine/base`
- Modify: `/home/flynn/SiteEngine/src/site_engine/palettes.py`
- Modify: `/home/flynn/SiteEngine/src/site_engine/assemble.py`
- Modify: `/home/flynn/SiteEngine/src/site_engine/update.py`
- Modify: `/home/flynn/SiteEngine/theme/_includes/head.html`
- Modify: `/home/flynn/SiteEngine/theme/_layouts/default.html`
- Modify: `/home/flynn/SiteEngine/theme/_layouts/lesson.html`
- Modify: `/home/flynn/SiteEngine/theme/_sass/_lesson.scss`
- Modify: `/home/flynn/SiteEngine/theme/_sass/_nav-dropdown.scss`
- Modify: `/home/flynn/SiteEngine/README.md`
- Test: `/home/flynn/SiteEngine/tests/test_section_nav.py` (created in Task 1)
- Test: `/home/flynn/SiteEngine/tests/js/section-nav.test.mjs` (created in Task 1)
- Test: `/home/flynn/SiteEngine/tests/test_palettes.py`
- Test: `/home/flynn/SiteEngine/tests/test_assemble.py`
- Test: `/home/flynn/SiteEngine/tests/test_templates.py`
- Test: `/home/flynn/SiteEngine/tests/test_theme_css.py`
- Test: `/home/flynn/SiteEngine/tests/test_update.py`

**Interfaces:**
- Consumes: Task 1 & Task 2 commits on `~/ggbsite` `main`.
- Produces: Updated `SiteEngine` package inheriting `_includes/section-nav.html`, `_sass/_section-nav.scss`, and `assets/js/section-nav.js` for all consumer sites, with `80ch` lesson measure preserved and `.section-nav` hidden in print.

- [ ] **Step 1: Advance `SiteEngine/base` submodule**

Run: `cd /home/flynn/SiteEngine && site-engine update-base`
Expected: `base/` advances to Task 2's commit on `~/ggbsite` `main` with `rebuild_image: False` (Gemfile.lock unchanged).

- [ ] **Step 2: Update SiteEngine engine tests first (failing)**

- `tests/test_palettes.py`: assert `"section-nav"` is in `BASE_PARTIALS` right before `"utilities"` and appears in generated `styles.scss` between `"footer"` and `"utilities"`.
- `tests/test_assemble.py`: add `"assets/js/section-nav.js"` to `_make_engine()` and `test_constants_match_contract()`.
- `tests/test_update.py`: add `"assets/js/section-nav.js"` to `expected` in `test_shadow_warnings_covers_all_watched_files()` and to `upstream` setup/modification in `test_update_warns_on_watched_files_and_flags_gemfile_lock_rebuild()`.
- `tests/test_theme_css.py`: assert `".section-nav"` is in the `@media print` hide selector set in `_nav-dropdown.scss`, and assert `"calc(80ch + 248px)"` and `@include respond-to(wide)` appear in `_lesson.scss`.
- `tests/test_templates.py`: update `IncludesFS` to accept a list of dirs `[THEME / "_includes", ROOT / "base/_includes"]`; add assertions in `test_head_loads_self_hosted_fonts_and_nav_menus_module` for `<script type="module" src="/assets/js/section-nav.js">`; add `test_default_and_lesson_layouts_render_section_nav_and_respect_opt_out` checking `default.html` and `lesson.html` emit `<nav class="section-nav" aria-label="Jump to section" hidden>` when enabled and omit it when `page.section_nav` is `False`.

- [ ] **Step 3: Run targeted `pytest` to confirm failures**

Run: `cd /home/flynn/SiteEngine && uv run pytest tests/test_palettes.py tests/test_assemble.py tests/test_update.py tests/test_theme_css.py tests/test_templates.py -q`
Expected: FAIL on the new assertions.

- [ ] **Step 4: Implement SiteEngine wiring**

- `src/site_engine/palettes.py`: insert `"section-nav"` right before `"utilities"` in `BASE_PARTIALS`.
- `src/site_engine/assemble.py`: add `"assets/js/section-nav.js"` to `BASE_THEME_FILES`.
- `src/site_engine/update.py`: add `"assets/js/section-nav.js"` to `WATCHED_FILES`.
- `theme/_includes/head.html`: add `<script type="module" src="{{ '/assets/js/section-nav.js' | relative_url }}"></script>` right after `nav-menus.js`.
- `theme/_layouts/default.html` & `theme/_layouts/lesson.html`: add `{% include section-nav.html %}` as the first child inside `<main id="main">`.
- `theme/_sass/_lesson.scss`: directly after `.lesson #main.reading { max-width: 80ch; }`, add:
  ```scss
  .lesson #main.reading:has(> .section-nav:not([hidden])) {
      max-width: calc(80ch + 248px);

      @include respond-to(wide) {
          max-width: 80ch;
      }
  }
  ```
- `theme/_sass/_nav-dropdown.scss`: add `.section-nav` to the `@media print` `display: none;` selector list.
- `README.md`: briefly document `section-nav` (`section_nav: false`, `data-section-nav="off"`, `data-section-nav-ignore`, `data-section-nav-label`, `data-section-nav-slot="side"`) under shared theme features.

- [ ] **Step 5: Run full SiteEngine verification suite**

Run: `cd /home/flynn/SiteEngine && site-engine check && uvx ruff check && uv run pytest -v && node --test tests/js/*.test.mjs`
Expected: all commands exit `0` with zero warnings and zero failures.

- [ ] **Step 6: Commit in `~/SiteEngine`**

```bash
git -C /home/flynn/SiteEngine add -- base src/site_engine/palettes.py src/site_engine/assemble.py src/site_engine/update.py theme/_includes/head.html theme/_layouts/default.html theme/_layouts/lesson.html theme/_sass/_lesson.scss theme/_sass/_nav-dropdown.scss README.md tests/
git -C /home/flynn/SiteEngine commit -m "feat: integrate shared section-nav from ggbsite base"
```

---

### Task 4: Breakwater Rollout (Replace ICE Question Bar & Concise Rail Labels)

**Files:**
- Modify: `/home/flynn/Breakwater/site/_layouts/topic.html`
- Modify: `/home/flynn/Breakwater/site/_sass/_breakwater.scss`
- Modify: `/home/flynn/Breakwater/site/index.html`
- Modify: `/home/flynn/Breakwater/site/_includes/ice-expansion.html`
- Modify: `/home/flynn/Breakwater/site/_includes/ice-results.html`
- Modify: `/home/flynn/Breakwater/site/_includes/ice-spending.html`
- Modify: `/home/flynn/Breakwater/site/_includes/ice-legal-outcomes.html`
- Modify: `/home/flynn/Breakwater/site/_includes/ice-stay-cost.html`

**Interfaces:**
- Consumes: `SiteEngine` Task 3 (`section-nav` partial/CSS/JS, `data-section-nav-label`).
- Produces: Unified Jump-to rail on Breakwater HSR & ICE reports (leaving `data-jump` timeline buttons intact).

- [ ] **Step 1: Replace `.bw-ice-questions` and add `section_nav: false` on homepage**

- `site/_layouts/topic.html`: remove the `<nav class="bw-money bw-ice-questions" ...>...</nav>` block (lines 55–63).
- `site/_sass/_breakwater.scss`: remove the `.bw-ice-questions { ... }` rule (lines 1196–1201).
- `site/index.html`: add `section_nav: false` to front matter.
- Do **not** touch `data-jump` in `site/_includes/ice-operations.html` or `site/assets/js/operation-cost.js`.

- [ ] **Step 2: Add concise `data-section-nav-label` overrides on sentence-length ICE `<h2>` headings**

Preserve the visible `<h2>` text verbatim; only add `data-section-nav-label`:
- `ice-expansion.html`: `#expansion-title` → `"Warehouse purchases"`, `#dollar-title` → `"Detention operators"`.
- `ice-results.html`: `#custody-title` → `"Who made the arrests"`, first `#ice-results-title` → `"Spending vs. enforcement"`, second `#ice-results-title` → `"Removals and returns"`, `#ice-supervision-title` → `"Detention vs. supervision"`.
- `ice-spending.html`: `#beds-title` → `"Empty detention beds"`.
- `ice-stay-cost.html`: `#ice-stay-cost-title` → `"Cost of a stay"`.
- `ice-legal-outcomes.html`: `#ice-legal-outcomes-title` → `"Taxpayer legal claims"`.

- [ ] **Step 3: Rebuild Breakwater and verify output**

Run:
```bash
cd /home/flynn/Breakwater \
  && ./scripts/build_site.sh \
  && grep -q 'class="section-nav"' data/site/_site/topics/ice-immigration/index.html \
  && ! grep -q 'bw-ice-questions' data/site/_site/topics/ice-immigration/index.html \
  && grep -q 'data-jump' data/site/_site/topics/ice-immigration/index.html \
  && grep -q 'data-section-nav-label="Warehouse purchases"' data/site/_site/topics/ice-immigration/index.html \
  && ! grep -q 'class="section-nav"' data/site/_site/index.html
```
Also run Breakwater's existing test suite if present (`ls tests/` → run documented runner). Confirm exit `0`.

- [ ] **Step 4: Commit in `~/Breakwater`**

```bash
git -C /home/flynn/Breakwater add -- site/_layouts/topic.html site/_sass/_breakwater.scss site/index.html site/_includes/ice-expansion.html site/_includes/ice-results.html site/_includes/ice-spending.html site/_includes/ice-legal-outcomes.html site/_includes/ice-stay-cost.html
git -C /home/flynn/Breakwater commit -m "feat: adopt shared section-nav and replace ICE question bar"
```

---

### Task 5: Career Arc Rollout (`career.css` Rail-Safe Margins & Notes)

**Files:**
- Modify: `/home/flynn/vault/career/journey/site/css/career.css`

**Interfaces:**
- Consumes: `SiteEngine` Task 3 (`#main:has(> .section-nav:not([hidden]))`).
- Produces: Rail-safe figure margins and inline `.note` placement on `career-story.html` and `career-arc.html`.

- [ ] **Step 1: Add rail-safe overrides in `/home/flynn/vault/career/journey/site/css/career.css`**

Directly before the `/* phone — last, so it overrides everything above */` block, add:

```css
/* Keep wide story figures and margin notes clear of the shared right-side section rail */
#main:has(> .section-nav:not([hidden])) .ch-art.wide { margin-left: 0; margin-right: 0; }
#main:has(> .section-nav:not([hidden])) .note { float: none; clear: none; width: auto; margin: 0 0 var(--s3); }
```

- [ ] **Step 2: Rebuild Career Arc, run tests, and check symlink/permission invariants**

Run:
```bash
cd /home/flynn/vault/career/journey \
  && python3 scripts/build_site.py \
  && pytest scripts/test_cli.py -v \
  && test -z "$(find build/site -type l)" \
  && grep -q 'class="section-nav"' build/site/career-arc.html \
  && grep -q 'class="section-nav"' build/site/career-story.html \
  && grep -q '/assets/js/section-nav.js' build/site/career-story.html
```
Verify directory/file permissions in `build/site/` remain `0775` / `0664` (`find build/site -type d ! -perm 0775 -o -type f ! -perm 0664`). Expected: exit `0`, empty output.

- [ ] **Step 3: Commit if `~/vault/career/journey` is git-tracked**

Check `git -C /home/flynn/vault/career/journey rev-parse --show-toplevel`; if tracked, commit `site/css/career.css` by path.

---

### Task 6: TheHub, Headhunter, CycleWatch, and ProtoLayout Rollout

**Files:**
- Modify: `/home/flynn/TheHub/overlay/index.html`
- Modify: `/home/flynn/Headhunter/site/index.html`
- Modify: `/home/flynn/ProtoLayout/site/index.html`
- (No source edit needed for `CycleWatch/site/index.html` — it keeps `section-nav` enabled for `Usage`, `Credits`, `Subscription quota`.)

**Interfaces:**
- Consumes: `SiteEngine` Task 3.
- Produces: Rebuilt and tested outputs for all four consumer sites.

- [ ] **Step 1: Add `section_nav: false` opt-outs to homepage/review app front matter**

Add `section_nav: false` to YAML front matter in:
- `/home/flynn/TheHub/overlay/index.html`
- `/home/flynn/Headhunter/site/index.html`
- `/home/flynn/ProtoLayout/site/index.html`

- [ ] **Step 2: Rebuild and test each site using its documented runner**

Run sequentially (do NOT use `uv run pytest` inside `CycleWatch` or `Headhunter`):
1. **TheHub:** `cd /home/flynn/TheHub && uv run thehub check && uv run pytest -q -k "not test_section_ecs_library" && ./build.sh`
2. **Headhunter:** `cd /home/flynn/Headhunter && ./scripts/build_review_ui.sh && ./venv/bin/pytest -v`
3. **CycleWatch:** `cd /home/flynn/CycleWatch && ./scripts/build_web.sh && python3 -m pytest -v && uvx ruff check . && usage-ledger site`
4. **ProtoLayout:** `cd /home/flynn/ProtoLayout && ./build.sh`

Assert built HTML contracts:
- TheHub built `index.html` omits `class="section-nav"`; a built lesson page includes `class="section-nav"` and `/assets/js/section-nav.js`.
- Headhunter built `index.html` omits `class="section-nav"`.
- CycleWatch built `index.html` includes `class="section-nav"` and `/assets/js/section-nav.js`.
- ProtoLayout built `index.html` omits `class="section-nav"`; built `projects/gridrunner/index.html` includes `class="section-nav"` and `data-section-nav-slot="side"`.

- [ ] **Step 3: Commit in modified consumer repos**

Commit `overlay/index.html` in `~/TheHub`, `site/index.html` in `~/Headhunter`, and `site/index.html` in `~/ProtoLayout` (only if tracked and clean).

---

### Task 7: Multi-Site Audit & Browser Visual Verification

**Files:**
- None (verification only; fix only reproducible regressions found).

- [ ] **Step 1: Run `gg-site-qa` across all live origins**

Run: `node ~/.claude/skills/gg-site-qa/scripts/audit_site.mjs --all`
Expected: exit `0`, `<= 1px` header/brand drift vs `https://thehub.ggbytes.com/`, HTTP `200` on `/assets/js/section-nav.js` and `/assets/icons/{external-site,new-window}.svg`, `0` console/HTTP errors, `0` horizontal overflow.

- [ ] **Step 2: Browser visual check across viewports**

Inspect at desktop (`1440px`, `1100px`), nav/wide (`900px`, `768px`), and mobile (`390px`):
- `ggbsite` local build: Home (no rail), Post (rail/dropdown), Project & Course (sticky `[data-section-nav-slot="side"]` card on desktop, top dropdown on `<= 1024px`), About, Privacy, Archives.
- TheHub: lesson page (prose keeps `80ch` measure beside rail), logs page, homepage (no rail).
- Breakwater: ICE report (concise rail labels, `.bw-ice-questions` gone, `data-jump` timeline buttons still work), HSR report (rail starts at top, not below report).
- Career Arc: `career-story.html` (`Chapter N ...` labels spaced cleanly, wide figures clear of rail), `career-arc.html`.
- CycleWatch: `Usage`, `Credits`, `Subscription quota` rail, no table crowding at `1100px`.
- ProtoLayout: `gridrunner` project page with sticky sidebar card.
- Headhunter: clean opt-out (no rail).

- [ ] **Step 3: Confirm excluded sites are untouched**

Run: `git -C /home/flynn/Permanence status -s && git -C /home/flynn/EndOfLine status -s`
Expected: no changes attributable to this work.

- [ ] **Step 4: Report pages, viewport widths checked, and verification results**

Note any listing/index pages (`projects.html`, `csumb.html`, `services.html`, `flowchart.html`) that looked redundant and were opted out during visual review.
