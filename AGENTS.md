# AGENTS.md — ggbsite

Gary Gigabytes: personal portfolio, technical blog and CSUMB course
documentation. Jekyll 4.3 static site on Google Cloud Run, aimed at recruiters
and engineers interested in robotics, autonomous systems and ML.
`_site/AGENTS.md` is generated output, never a source of instructions.

## Content

- Blog posts: `_posts/YYYY-MM-DD-slug.md`, served at `/`.
- Projects: `_projects/<slug>.md`, served at `/projects/`.
- CSUMB courses: `_csumb/cstXXX.md`, served at `/csumb/`.
- Tags come from `_data/tag_links.yml`; reuse an existing tag before adding one.
- Required front matter: `layout`, `title`, `date`, plus `description` for
  projects and `course`, `semester`, `description` for courses. Copy a sibling
  file for the optional fields.
- Project card images are about 400x300px.
- `<!--more-->` ends a post's archive excerpt.

## Voice

Authentic, analytical, conversational. Mix dense technical blocks (bullets,
code, links to repos and papers) with short punchy sentences and the occasional
relatable aside. Favor active verbs and the energy of the work; skip corporate
speak and long academic paragraphs.

## Citations and references

Any fact, value, method or result taken from published work is cited the way a
wiki does it: a numbered inline marker linking to a reference list at the
bottom, which links back. Live examples: `_projects/ggbleed.md`,
`_projects/ggpack.md`, `_projects/ggswarm.md`.

- **Inline:** a kramdown footnote, `[^key]`, placed after the punctuation
  (`...a lab rig.[^b10]`). It renders as `[n]`. Reuse the key for every
  citation of the same source; kramdown numbers by first use and adds one
  back-link per citation. Write footnotes only as `[^key]`, never as `<sup>`.
- **Key:** a short lowercase slug: the source's ID where one exists (Dropout ECS
  IDs such as `b3` and `p5` on c0ldbleed, matching that repo's own sources
  file) or the method name (`gatv2`, `ppo`).
- **List:** every definition sits at the very end of the file under a final
  `## References` heading, the page's last heading, in first-citation order.
- **Format:** `Surname, Surname (Year). "Article Title". *Venue* vol(issue): pages. Location. [link](url)`
  - Surnames only. Up to four authors; beyond that the first four, then "et al.".
  - Books, theses and reports: italic title, no quotes.
  - Location is the table, figure or section the material came from, when the
    page relies on a specific value.
  - Link preference: DOI (`[doi:10.x/y](https://doi.org/10.x/y)`), then arXiv,
    then the publisher's or agency's official URL. Link only open, public
    copies: no paywalled copy, local path or tailnet-only Dropout ECS site.
- **Verify before publishing:** resolve every DOI or URL and check title,
  authors, year, volume and pages against the record
  (`curl -sLH 'Accept: application/vnd.citationstyles.csl+json' https://doi.org/<doi>`).
  Cite from the record, never from memory.
- **Excerpts:** keep citations below `<!--more-->`, because archive cards would
  show markers whose references are missing.
- **Ordinary links:** tools, products, docs and repositories are plain inline
  links, not citations.
- **Styling:** the citations block of `_sass/_content.scss`; the back-link
  glyph is `kramdown.footnote_backlink` in `_config.yml`.

## CSS

Read `docs/css-architecture.md` before touching the stylesheet. Three rules
carry most of the weight:

- **The palette is closed.** Every colour is a token in `_sass/_tokens.scss`.
  Four documented literals sit outside it; add no fifth silently.
- **Three breakpoints only:** `respond-to(wide|nav|mobile)` at 1024 / 860 /
  700px. A fourth width re-creates the 701-860px bug this replaced.
- **Responsive rules live with their component**, nested via `respond-to()`.
  No partial contains a bare `@media`.

Styles are dark-mode-first vanilla Sass with no frameworks.
`$font-brand` sets `Audiowide` weight `400` on `.nav-name` (`_sass/_nav.scss`),
with teal `GARY` (`<em>`) and white `GIGABYTES`.
`script/dead-css.py --count` must report `0`; CI fails the build otherwise.

## Visual review

Use `$ui-ux-pro-max` for responsive and accessibility checks and
`$frontend-design` when assessing layout or typography changes. Follow the
tokens in `_sass/_tokens.scss` and the canonical mark spec in
`assets/branding/logo/mark/ggbsite-g.json` (keeping root copies
`mark-bare.svg`, `favicon.svg`, `favicon-32.png`, `favicon.ico`, and
`apple-touch-icon.png` matched to `assets/branding/logo/mark/`).

- Inspect affected pages in a browser at desktop and phone widths. For
  responsive changes, also sample the range between the mobile and nav breakpoints.
- Check the order and visibility of key content, text wrapping, horizontal
  overflow, keyboard focus, and the mobile menu. Check images in their actual
  card and detail layouts for clipping, readable labels, and old names baked
  into the artwork.
- Report the pages and viewport widths checked, plus any reproducible issues.
  Pair the visual review with the build and link checks below.

## Deploy

Pushing or merging to `main` runs `.github/workflows/deploy.yml`. Its `verify`
job calls `.github/workflows/lint.yml` on the exact same commit SHA (including
blocking HTMLProofer, dead CSS, geometry, RuboCop, YAML, Markdown, Actions and
Dockerfile checks) before `build-and-deploy` runs. Protect both workflow files
against direct edits to prevent bypassing this gate. Cloud Build tags the image with `${{ github.sha }}`
and Actions deploys the resolved immutable `sha256` digest to Cloud Run
(`us-central1`) behind the load balancer for `garygigabytes.com`. Pull
requests run `.github/workflows/lint.yml`. Read `DEPLOYMENT.md` before changing
the pipeline and `CLOUD_RUN_SETUP.md` before changing infrastructure.

## Code standards

Python follows strict PEP 8 (snake_case filenames, 88 to 100 character lines).
Ruby, YAML, Markdown and Dockerfile style come from `.rubocop.yml`,
`.yamllint.yml`, `.markdownlint-cli2.yaml` and `.hadolint.yaml`. Run
`bundle exec jekyll build` and `bundle exec htmlproofer ./_site --disable-external`
before pushing.
