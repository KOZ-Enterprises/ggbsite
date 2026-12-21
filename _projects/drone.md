---
layout: project
skygrid_member: true
title: "SkyBit"
card_image: "/assets/imgs/project/drone2.png"
card_image_blend: screen
description: "A custom quadcopter concept for learning how flight control works."
status: "dormant"
status_detail: "Parked · optional flight-control branch"
order: 8
project-tag: "drone"
tools: 
  - name: "Solidworks"
  - name: "Onshape"
  - name: "Arduino"
  - name: "C++"
  - name: "Clion"
  - name: "PlatformIO"
---

<figure>
  <figcaption><strong>Proposed flight-control loop</strong></figcaption>
  <ol class="architecture-flow" aria-label="Proposed SkyBit flight-control loop">
    <li><strong>Set a target</strong> The pilot sends a command by radio.</li>
    <li><strong>Measure and compare</strong> The controller estimates the tilt from motion sensors and compares it with the target.</li>
    <li><strong>Adjust and repeat</strong> The controller updates the motor outputs and checks the tilt again.</li>
  </ol>
</figure>

## Project Overview

I planned SkyBit as a hands-on flight-control branch of
[SkyGrid]({{ '/projects/ggskygrid/' | relative_url }}). The main path starts
with a Crazyflie for early physical flight. For SkyBit, I’d check the
controller’s sensor readings and motor commands on the bench before
assembling an airframe.

The name is a *Tron* nod: Bit is Flynn's little hovering companion.
If I return to the custom build, I’ll follow these milestones.

### Roadmap & Development Phases

<!-- markdownlint-disable MD033 MD046 -->
<div class="roadmap-summary">
<span class="roadmap-summary-item"><strong>Parked</strong></span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">8 Development Milestones</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">Avionics & Swarm Track</span>
</div>

<div class="roadmap-track">
<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 0</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Conceptualization & Architecture</h4>
<p class="phase-details">Avionics layout, power distribution budgeting, and PlatformIO toolchain selection.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 1</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Airframe CAD & Structural Design</h4>
<p class="phase-details">3D-printed and carbon-fiber frame design in SolidWorks/Onshape with optimized thrust-to-weight ratio.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 1.5</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Remote Controller Hardware</h4>
<p class="phase-details">Custom handheld transmitter enclosure, dual-axis hall effect gimbals, and battery integration.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 2</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Flight Controller Bench Build</h4>
<p class="phase-details">Arduino/ESP32 sensor fusion (IMU, barometer) and real-time PID attitude stabilization firmware.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 2.5</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Controller Firmware</h4>
<p class="phase-details">Low-latency telemetry communications, channel calibration, and failsafe watchdog logic.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 3</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Chassis Assembly & Wiring</h4>
<p class="phase-details">ESC wiring, brushless motor mounting, vibration isolation, and physical hardware assembly.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 4</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Hover & Flight Verification</h4>
<p class="phase-details">Tethered thrust tests, dynamic PID tuning, telemetry logging, and autonomous return-to-home.</p>
</div>

<div class="roadmap-phase is-stretch">
<div class="phase-header">
<span class="phase-badge">Phase 5</span>
<span class="status-tag" data-status="stretch"><span class="status-dot"></span>Stretch</span>
</div>
<h4 class="phase-title">Swarm Sim-to-Real Transfer</h4>
<p class="phase-details">Flying certified multi-drone plans from the shared planning core, as one unit of a small swarm.</p>
</div>
</div>
<!-- markdownlint-enable MD033 MD046 -->

## Technical Approach

- Frame: Custom chassis designed in SolidWorks/Onshape
- Flight Controller: Arduino/ESP32-based with PlatformIO toolchain
- Control Software: C++ firmware for motor control,
  sensor fusion, and PID stabilization
- Remote Controller: Separate custom-built controller
  with its own hardware and software stack

## Connection to SkyFlies

The firmware, IMU, and radio-link work on
[GridRunner]({{ '/projects/rover/' | relative_url }}) is the groundwork I’d
bring into SkyBit if I return to it. SkyFlies builds on a checked planning
core and repeatable single-aircraft missions.
