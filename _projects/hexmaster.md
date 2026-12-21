---
layout: project
title: "HexMaster"
card_image: "/assets/imgs/project/hexmaster-logo.png"
description: "A Discord bot that turns Foxhole stockpile screenshots into inventory records players can search and compare."
status: "dormant"
status_detail: "Paused · Guild testing and verification"
order: 7
project-tag: "hexmaster"
tools: 
  - name: "Python"
  - name: "PostgreSQL"
  - name: "Docker"
  - name: "SQLAlchemy"
  - name: "OCR"
  - name: "WarAPI"
resources:
  - name: "HexMaster Repository"
    link: "https://github.com/garykuepper/HexMaster"
    icon: "fa-brands fa-github"

reflection: "HexMaster bridges the gap between raw game data and strategic logistics, turning chaotic stockpiles into a searchable, actionable intelligence network."
---

<div class="stockpile-example">
  <figure>
    <img src="{{ '/assets/imgs/project/hexmaster-manacle-stockpile.png' | relative_url }}" width="600" height="124"
         alt="Cropped Foxhole seaport stockpile panel. The first two counts are 61 and 7, and the next row starts with 120." />
    <figcaption><strong>The Manacle seaport.</strong> This crop shows the in-game stockpile panel from the public screenshot sample.</figcaption>
  </figure>
  <table>
    <caption>Three rows from the recorded export</caption>
    <thead>
      <tr><th scope="col">Item</th><th scope="col">Crates</th><th scope="col">Units</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Soldier Supplies</th><td>61</td><td>610</td></tr>
      <tr><th scope="row">Maintenance Supplies</th><td>7</td><td>700</td></tr>
      <tr><th scope="row">Basic Materials</th><td>120</td><td>12,000</td></tr>
    </tbody>
  </table>
</div>

The crate count is what the player sees in the screenshot. The unit total accounts
for how many items go in each crate. Here, 120 crates of Basic Materials become
12,000 units. [See the full sample export](https://github.com/garykuepper/HexMaster/blob/993656f3b4ae736037a19e892d72240e292da856/data/samples/Foxhole%20Logi%20Tool%20-%20TheManacle.tsv).

## Project Overview

Players upload a screenshot with `/report`. HexMaster sends it to the
[Foxhole Stockpiles OCR service](https://github.com/xurxogr/foxhole-stockpiles),
looks up the detected item codes in its catalog, and shows the player a draft
to review before saving.

Each approved report creates a new inventory snapshot. The bot uses those
records to find nearby stockpiles and compare what one town has with what
another needs.

### Roadmap & Development Phases

<!-- markdownlint-disable MD033 MD046 -->
<div class="roadmap-summary">
<span class="roadmap-summary-item"><strong>Phase 4</strong> Paused</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">6 Development Milestones</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">Logistics Automation Track</span>
</div>

<div class="roadmap-track">
<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 1</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Foundation & Core Architecture</h4>
<p class="phase-details">Implemented snapshot-based storage model using PostgreSQL and SQLAlchemy for non-destructive historical tracking.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 2</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">OCR Ingestion & Stockpile Reporting</h4>
<p class="phase-details">Integrated computer vision OCR pipelines to transcribe in-game stockpile screenshots into structured records via <code>/report</code>.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 3</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Supply Chain Algorithms & Hex Math</h4>
<p class="phase-details">Developed requisition algorithms with 4x Seaport multipliers and custom Cartesian-Staggered hex math for accurate distance sorting.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 4 &middot; Current Milestone</span>
<span class="status-tag" data-status="dormant"><span class="status-dot"></span>Dormant</span>
</div>
<h4 class="phase-title">Guild Testing & Verification</h4>
<p class="phase-details">Paused at live testing with Foxhole logistics regiments, covering OCR edge cases, command response latency, and database concurrency.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 5</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Production Containerization</h4>
<p class="phase-details">Fully Dockerized cloud deployment with automated Postgres health checks, volume backups, and zero-downtime restarts.</p>
</div>

<div class="roadmap-phase is-stretch">
<div class="phase-header">
<span class="phase-badge">Phase 6</span>
<span class="status-tag" data-status="stretch"><span class="status-dot"></span>Stretch</span>
</div>
<h4 class="phase-title">Threat Mapping & WarAPI Live Alerts</h4>
<p class="phase-details">Live WarAPI dynamic map integration to overlay frontline contested roads, driver hazard routing, and automated supply drop pings.</p>
</div>
</div>
<!-- markdownlint-enable MD033 MD046 -->

## Core Features

- **Intelligence Reporting**: Users file reports by uploading stockpile screenshots via `/report`. The bot uses OCR to transcribe item codes, quantities, and crate statuses. Every import creates a time-stamped record for trend analysis.
- **Requisition Orders**: Compare a Shipping Hub against a Receiving Town with automatic Seaport/Warehouse detection (4x multiplier), crate-standardized units, and priority sorting by mission-critical importance.
- **Strategic Reconnaissance**: Global item search across the entire World Conquest map using custom **Cartesian-Staggered** hex math for accurate distance sorting. Syncs 918+ town locations from WarAPI.

## Technical Architecture

- **Discord Bot**: Built with `discord.py` and `SQLAlchemy`
- **Database**: **PostgreSQL** with `asyncpg` for high-performance async queries
- **Sync Logic**: Standalone Python scripts for seeding regions and syncing with **WarAPI**
- **Deployment**: Fully **Dockerized** for consistent execution across environments
