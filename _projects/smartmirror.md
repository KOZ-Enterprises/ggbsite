---
layout: project
title: "Smart Mirror"
card_image: "/assets/imgs/smartmirror/magicmirror_final_cropped.jpg?v=20261220"
card_image_inset: true
description: "A wall-mounted mirror that displays my clock, weather, and calendar from a Raspberry Pi."
status: "shipped"
status_detail: "Shipped · Production"
reflection: "This was one of my first DIY tech builds and helped me understand the basics of Linux, web-based UIs, and integrating hardware into a polished product."
resources:
  - name: "MagicMirror² Framework"
    link: "https://magicmirror.builders/"
    icon: "fas fa-link"
order: 6
project-tag: "smart-mirror"
tools:
  - name: "Raspberry Pi"
  - name: "MagicMirror²"
---

<figure>
  <img src="{{ '/assets/imgs/smartmirror/magicmirror_final_cropped.jpg?v=20261220' | relative_url }}" width="3072" height="1991"
       alt="Finished Smart Mirror showing a blue clock, calendar, and weather display through the reflective acrylic." />
  <figcaption><strong>The finished mirror.</strong> MagicMirror² runs on a Raspberry Pi 4. The monitor sits behind two-way acrylic so the display can show through the reflection.</figcaption>
</figure>

## Project Overview

Fitting the display, Pi, and cables into a shallow picture frame was the
part that took the most trial and error.

### Behind the glass

<figure>
  <img src="{{ '/assets/imgs/smartmirror/mm-final-overview.webp' | relative_url }}" width="1600" height="944" loading="lazy"
       alt="Back of the mirror frame showing the monitor, foam spacers, Raspberry Pi, and cables." />
  <figcaption>Foam spacers center the display inside the frame. The Pi and its cables fit behind the monitor.</figcaption>
</figure>

<figure>
  <img src="{{ '/assets/imgs/smartmirror/mm-final-micro-hdmi-final2.webp' | relative_url }}" width="1600" height="1205" loading="lazy"
       alt="Close-up of the Raspberry Pi 4 micro-HDMI ports with the right-angle adapter beside them." />
  <figcaption>I picked a right-angle micro-HDMI adapter to save depth. The plug faced the wrong way on the Pi 4, so I had to rethink how the cable would fit.</figcaption>
</figure>

[See the full rebuild and assembly photos]({% post_url 2025-07-19-smart-mirror-build %}).

### Build Roadmap & Milestones

<!-- markdownlint-disable MD033 MD046 -->
<div class="roadmap-summary">
<span class="roadmap-summary-item"><strong>Shipped</strong> Complete</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">4 Build Milestones</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">Embedded IoT Track</span>
</div>

<div class="roadmap-track">
<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 1</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Concept & Optical Sourcing</h4>
<p class="phase-details">Evaluated two-way acrylic mirror transmittance, viewing angles, and frame dimensional tolerances.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 2</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Frame Assembly & Initial Build</h4>
<p class="phase-details">Built the custom wood chassis, fitted the 18.5" 1080p display, and set up the initial Raspberry Pi bench.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 3</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Circuit Isolation & Pi 4 Rebuild</h4>
<p class="phase-details">Redesigned the internal power wiring with isolated 110V power supplies and upgraded compute to a Raspberry Pi 4.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 4</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">MagicMirror² Customization & Wall Mount</h4>
<p class="phase-details">Configured localized calendar, weather, and news feeds on Linux with automatic startup and wall installation.</p>
</div>
</div>
<!-- markdownlint-enable MD033 MD046 -->

## Build Details

- **Display**: 18.5" 1080p portable monitor behind a two-way
  acrylic mirror in an 11x17 frame
- **Compute**: Raspberry Pi 4 (1GB) — upgraded from a Pi 3
  after the original build shorted out
- **Software**: MagicMirror² with calendar, weather, and
  news modules

## Lessons Learned

This was one of my first DIY tech builds. It taught me the
basics of Linux, web-based UIs, embedded power management,
and integrating hardware into a polished product. The first
build ended with a fried monitor and Pi after accidentally
shorting the 110V circuit — so the rebuild was an exercise
in doing things right the second time.
