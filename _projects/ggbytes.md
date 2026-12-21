---
layout: project
title: "Gary Gigabytes"
card_image: "/assets/imgs/ggbytes/ggbytes-home-desktop.webp"
card_image_inset: true
description: "The Jekyll portfolio and engineering log I built to document my projects and coursework."
status: "active"
status_detail: "Engineering portfolio and research log"
project-tag: "gary-gigabytes"
order: 5
tools: 
  - name: "Jekyll"
  - name: "CSS"
  - name: "HTML5"
  - name: "Font Awesome"
  - name: "Google Fonts"
  - name: "Jekyll Paginate"
  - name: "Docker"
  - name: "Nginx"
  - name: "Google Cloud Run"
  - name: "GitHub Actions"
  - name: "Cloudflare"
---

<figure>
  <picture>
    <source media="(max-width: 700px)" srcset="{{ '/assets/imgs/ggbytes/ggbytes-home-mobile.webp' | relative_url }}" width="390" height="788" />
    <img src="{{ '/assets/imgs/ggbytes/ggbytes-home-desktop.webp' | relative_url }}" width="1200" height="900"
         alt="Gary Gigabytes homepage with a blueprint-grid introduction, a Browse Projects button, and a SkyFlies feature." />
  </picture>
  <figcaption><strong>The current homepage.</strong> I put the project links and featured work ahead of the log. On phones the navigation collapses into a menu and the buttons stack.
    <a href="{{ '/' | relative_url }}">Open the homepage</a>.
  </figcaption>
</figure>

## Project Overview

I use the site to keep a record of what I’m building and what I learned
along the way. Jekyll turns the same Markdown sources into project pages,
course pages, and a dated log. The site runs on Google Cloud Run.

### Roadmap & Development Phases

The site's architecture has evolved through the following technical milestones:

<!-- markdownlint-disable MD046 -->
<div class="roadmap-summary">
<span class="roadmap-summary-item"><strong>Phase 8</strong> In Progress</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">8 Development Milestones</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">Platform Infrastructure Track</span>
</div>

<div class="roadmap-track">
<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 1</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Bare HTML/CSS & DigitalOcean Nginx</h4>
<p class="phase-details">Created the initial static site prototype running on a DigitalOcean droplet behind Nginx.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 2</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Jekyll Static Engine Integration</h4>
<p class="phase-details">Integrated Jekyll 4.3 with custom layouts for blog posts, project showcases, and CSUMB courses.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 3</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Responsive Design & Layout Flow</h4>
<p class="phase-details">Implemented fluid column layouts, card grids, and mobile-friendly navigation patterns.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 4</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Docker Containerization</h4>
<p class="phase-details">Containerized the Jekyll build environment for deterministic local preview and cloud deployments.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 5</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Cloud Run Migration & CI/CD</h4>
<p class="phase-details">Migrated from DigitalOcean to Google Cloud Run with Global Load Balancer, Cloudflare SSL, and automated GitHub Actions.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 6</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Sass Modularization & Token Architecture</h4>
<p class="phase-details">Deconstructed 3,356 lines of monolithic CSS into 8 Sass partials behind a closed 16-color palette and strict geometry rules.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 7</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">UI/UX Overhaul & Accessibility</h4>
<p class="phase-details">Engineered blueprint grid visuals, Chakra Petch / Roboto Mono type pairing, skip links, and WCAG AA contrast.</p>
</div>

<div class="roadmap-phase is-active">
<div class="phase-header">
<span class="phase-badge">Phase 8 &middot; Active Target</span>
<span class="status-tag" data-status="active"><span class="status-dot"></span>Active</span>
</div>
<h4 class="phase-title">Continuous Maintenance & Technical Documentation</h4>
<p class="phase-details">Ongoing additions of interactive engineering components, quality gates (geometry, dead-CSS, htmlproofer), and research notes.</p>
</div>
</div>
<!-- markdownlint-enable MD046 -->

## Technical Architecture

- **Static Site Generator**: Jekyll with custom layouts
  for projects, posts, and course pages
- **Styling**: Jekyll's native Sass — a token file plus eight
  documented partials, a closed sixteen-colour palette, and
  three breakpoints reached only through a `respond-to()` mixin
- **Deployment**: Dockerized Jekyll build, served via
  Google Cloud Run with a Global Load Balancer
- **CI/CD**: GitHub Actions triggers Cloud Build on push
- **DNS/CDN**: Cloudflare for caching and SSL

## Design History

Three visual generations so far. The old ones are kept on purpose: this project
exists to document the journey, and that includes what the site used to look
like. The order is inferred from the navigation labels — each generation's names
were renamed into the next — rather than from a dated record.

**First generation.** Centered wordmark over a horizontal nav reading
*Hobby Projects* and *BSCS Portfolio*, with a "Recent Updates" arrow list and
quote-styled post cards.

<figure>
  <img src="{{ '/assets/imgs/ggbytes/ggbytes-gen1.png' | relative_url }}" width="985" height="647" loading="lazy"
       alt="First-generation homepage with a centered GGBYTES wordmark, Hobby Projects and BSCS Portfolio tabs, and a Recent Updates list." />
</figure>

**Second generation.** Same centered shape, tightened type and spacing; the nav
became *Projects* and *CSUMB*.

<figure>
  <img src="{{ '/assets/imgs/ggbytes/ggbytes-gen2.png' | relative_url }}" width="975" height="657" loading="lazy"
       alt="Second-generation homepage with shorter Projects and CSUMB tabs below the centered wordmark." />
</figure>

**Current.** A left-aligned lockup with the G mark and a persistent navbar, an
introduction band carrying the role kicker and headline, and a featured project
hero. *CSUMB* became *Coursework*; the centered wordmark, the arrow list and the
quote cards are all gone.
