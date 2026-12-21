---
layout: project
skygrid_member: true
title: "GridRunner"
card_image: "/assets/imgs/project/rover-sil.png"
card_image_blend: screen
description: "A 4-wheel-steering ground rover: where I learn embedded hardware and firmware before anything flies."
status: "active"
status_detail: "Primary project · Milestone 1: Motors spin"
reflection: "Rover has taught me about wireless communication, embedded motor control, and practical hardware debugging. It's also helping lay the foundation for future robotics projects."
resources:
  - name: "GitHub Project Page"
    link: "https://github.com/users/garykuepper/projects/2/"
    icon: "fas fa-code"
  - name: "GridRunner Repository"
    link: "https://github.com/garykuepper/ggGridRunner"
    icon: "fa-brands fa-github"
order: 2
project-tag: "rover"
tools:
  - name: "STM32 (Blue Pill)"
  - name: "Arduino Pro Micro"
  - name: "XBee"
  - name: "PS4 Controller"
  - name: "C++"
  - name: "PlatformIO"
  - name: "3D Printing"
---

<figure>
  <img src="{{ '/assets/imgs/project/gridrunner-chassis-study.png' | relative_url }}" width="3400" height="2200"
       alt="Top-down rover drawing showing four tire sweeps around the chassis and a plot of clearances as the wheelbase changes." />
  <figcaption><strong>September 2026 chassis study.</strong> The red outlines show the space the tires need as they steer.
    <a href="{{ '/assets/imgs/project/gridrunner-chassis-study.png' | relative_url }}">Open the full-size chassis drawing</a>.
  </figcaption>
</figure>

I varied the wheelbase to see whether the tires and motors could clear the
battery and suspension through a steering sweep. The layout also checks how
much room each wheel needs for the rover to turn in place. These clearances
are design estimates.

## Project Overview

A ground rover with four independently steered wheels (Ackermann, crab and
spin-in-place modes). An STM32 Blue Pill runs the rover; an Arduino Pro
Micro reads a PS4 controller and talks to it over XBee radios. It is the
first step in my drone projects: I can learn firmware, IMU drift, motor
control and a failsafe radio link safely on the ground.

### Steering and Suspension

<figure>
  <img src="{{ '/assets/imgs/project/gridrunner-corner-detail.png' | relative_url }}" width="3400" height="2200" loading="lazy"
       alt="Section and plan of one rover corner showing the wheel, suspension upright, steering link, and servo." />
  <figcaption>The corner study shows how a servo at each wheel can steer it while the suspension moves.
    <a href="{{ '/assets/imgs/project/gridrunner-corner-detail.png' | relative_url }}">Open the full-size corner drawing</a>.
  </figcaption>
</figure>

<figure>
  <video controls playsinline preload="none" width="800" height="800"
         poster="{{ '/assets/imgs/project/gridrunner-steering-still.png' | relative_url }}" aria-label="Early GridRunner steering linkage animation">
    <source src="{{ '/assets/videos/gridrunner-steering.mp4' | relative_url }}" type="video/mp4" />
    <a href="{{ '/assets/videos/gridrunner-steering.mp4' | relative_url }}">Download the steering animation</a>
  </video>
  <figcaption>In this earlier linkage study, one central servo turns both front wheels through tie rods.
    The corner drawing above explores a separate servo at each wheel.</figcaption>
</figure>

### Roadmap & Development Phases

<!-- markdownlint-disable MD033 MD046 -->
<div class="roadmap-summary">
<span class="roadmap-summary-item"><strong>Milestone 1</strong> In Progress</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">4 Milestones</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">Ground → Air</span>
</div>

<div class="roadmap-track">
<div class="roadmap-phase is-active">
<div class="phase-header">
<span class="phase-badge">Milestone 1 &middot; Active Target</span>
<span class="status-tag" data-status="active"><span class="status-dot"></span>Active</span>
</div>
<h4 class="phase-title">Motors spin</h4>
<p class="phase-details">STM32 flashed; motors run forward and reverse with correct throttle scaling, wheels in the air.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Milestone 2</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Safe remote link</h4>
<p class="phase-details">PS4 → XBee → motors, with framed, CRC-checked packets and a dead-man's switch.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">In parallel</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Chassis build</h4>
<p class="phase-details">Suspension designed, printed and assembled, in parallel with the bench milestones.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Milestone 3</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Drives on remote</h4>
<p class="phase-details">Electronics in the chassis, driven around on the remote.</p>
</div>

<div class="roadmap-phase is-stretch">
<div class="phase-header">
<span class="phase-badge">Milestone 4</span>
<span class="status-tag" data-status="stretch"><span class="status-dot"></span>Stretch</span>
</div>
<h4 class="phase-title">Heading hold</h4>
<p class="phase-details">Encoders plus IMU hold a straight line.</p>
</div>
</div>
<!-- markdownlint-enable MD033 MD046 -->

## Technical Approach

- Compute: STM32 Blue Pill on the rover, Arduino Pro Micro in the
  remote, linked by XBee radios
- Input: PS4 controller for manual driving
- Drive: four driven wheels, each steered by its own servo
  (motor driver still being chosen)
- Chassis: 3D-printed custom frame
- Software: C++ firmware for motor control and
  wireless command parsing

## Connection to SkyFlies

This rover is the first hardware project on my autonomy path. After safe
remote driving, I’ll move to ROS 2 and simulation, then one Crazyflie, then
rover mapping and coordinated flight. I plan to apply navigation and
consensus algorithms developed in simulation to physical ground-based
platforms. SkyBit, my hobby drone, remains an optional branch.
