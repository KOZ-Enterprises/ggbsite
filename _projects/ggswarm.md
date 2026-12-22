---
layout: project
skygrid_member: true
title: "SkyFlies"
card_image: "/assets/imgs/project/skyflies.png"
description: "Decentralized drone-swarm research, moving from a simulated RL capstone toward a real swarm built on a certifiable planning core."
status: "active"
status_detail: "Simulation and planning · physical flights later"
order: 3
project-tag: "ggswarm"
tools:
  - name: "Python"
  - name: "PyTorch"
  - name: "Skybrush"
  - name: "NVIDIA Isaac Lab"
  - name: "GATv2"
  - name: "PPO"
  - name: "Crazyflie"
  - name: "ArduPilot"
resources:
  - name: "SkyFlies Repository"
    link: "https://github.com/garykuepper/SkyFlies"
    icon: "fa-brands fa-github"
  - name: "Capstone Repository (ggSwarm)"
    link: "https://github.com/garykuepper/ggSwarm"
    icon: "fa-brands fa-github"
---

<figure>
  <video controls playsinline preload="none" width="640" height="432"
         poster="{{ '/assets/imgs/project/skyflies-capstone-still.png' | relative_url }}" aria-label="SkyFlies capstone simulation with drones moving through obstacles">
    <source src="{{ '/assets/videos/skyflies-capstone.mp4' | relative_url }}" type="video/mp4" />
    <a href="{{ '/assets/videos/skyflies-capstone.mp4' | relative_url }}">Download the capstone simulation clip</a>
  </video>
  <figcaption><strong>Capstone simulation.</strong> The yellow aircraft fly in formation around obstacles marked in red.</figcaption>
</figure>

## Current Phase: Simulation and Planning (Post-Capstone)

After the capstone, three independent surveys led me to choose
predictable, checkable planning code as the foundation for a real swarm.
The first version of that planner is built in Cleared. It assigns
formation slots and checks proposed routes against separation and motion
limits. The next test is to compare planned and simulated flight paths in
CrazySim. The rover remains my main bench build.

The [linked research repo](https://github.com/garykuepper/SkyFlies) tracks the
learned GATv2[^gatv2]/PPO[^ppo] policy from the capstone and work on decentralized
coordination. I plan to benchmark that policy against the deterministic planner.
Physical swarm work follows simulation and single-aircraft tests.

## Technical Architecture

For the capstone, I split the architecture into the Brain (GATv2 spatial
reasoning) and the Muscles (MINCO[^minco] trajectory optimization), connected
through a GNSC 5-Layer model. Each simulated aircraft used local observations
and messages from its neighbors to decide how to move.

### GNSC 5-Layer Architecture

<ol class="architecture-flow" aria-label="Capstone architecture layers in execution order">
  <li><strong>Local sensing</strong> 12D body-frame state and relative positions of neighboring aircraft.</li>
  <li><strong>GNN message passing</strong> Two-layer GATv2 with sparse neighbor links (K=2) and an edge cache.</li>
  <li><strong>Distributed consensus</strong> MINCO minimum-jerk filter (T = 0.04 s) and SwarmRaft dropout handling.</li>
  <li><strong>Runtime safety shields</strong> CBF barrier constraints, clamped corrections, and MINCO synchronization.</li>
  <li><strong>Mission execution</strong> Maps thrust and moments to the simulated physics.</li>
</ol>

## Roadmap & Development Phases

<!-- markdownlint-disable MD046 -->
<div class="roadmap-summary">
<span class="roadmap-summary-item"><strong>Active</strong></span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">6 Milestones</span>
<span class="roadmap-summary-sep">&middot;</span>
<span class="roadmap-summary-item">Plan-and-Certify First</span>
</div>

<div class="roadmap-track">
<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 0</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Capstone Baseline</h4>
<p class="phase-details">v1.0.0-capstone: GATv2/PPO formation policy in Isaac Lab.</p>
</div>

<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">Phase 1</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h4 class="phase-title">Plan-and-Certify Core v1</h4>
<p class="phase-details">Built in Cleared: slot assignment, smooth transitions and a validator that proves separation, speed limits and geofence before flight.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 2</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">CrazySim Test</h4>
<p class="phase-details">Fly certified plans in the Crazyflie simulator and compare flown against planned.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 3</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Crazyflie Indoors</h4>
<p class="phase-details">One Crazyflie first, with repeatable missions. Add aircraft only after multi-drone simulation and positioning requirements are demonstrated.</p>
</div>

<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Phase 4</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h4 class="phase-title">Decentralized Replanning</h4>
<p class="phase-details">Drones react to each other live behind a safety filter; the RL policy is benchmarked head to head.</p>
</div>

<div class="roadmap-phase is-stretch">
<div class="phase-header">
<span class="phase-badge">Phase 5</span>
<span class="status-tag" data-status="stretch"><span class="status-dot"></span>Stretch</span>
</div>
<h4 class="phase-title">Outdoor Swarm</h4>
<p class="phase-details">ArduPilot outdoor drones, shared with the ggSkylight show platform.</p>
</div>
</div>
<!-- markdownlint-enable MD046 -->

---

## Archived Milestone: Academic Capstone (v1.0.0)

I completed the original research and simulation work for my Computer Science Capstone at CSUMB.

### Project Overview

For the capstone, I proposed a fully decentralized coordination framework to address vulnerabilities in centralized control of unmanned aerial vehicle swarms. Global formation behavior emerges from local agent interactions.

### Capstone Trailer

The original GG Swarm trailer uses twenty clips from Phase 5 of the capstone.
It shows the learned policy holding formation, avoiding obstacles and
coordinating in simulation.

<iframe width="560" height="315" src="https://www.youtube.com/embed/toPCBIbLLLM?si=Oy1DaxqxORCvJR57" title="GG Swarm capstone simulation trailer" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

### Capstone Timeline & Simulation Performance

I used NVIDIA Isaac Lab[^isaaclab] for GPU-accelerated physics, with high-fidelity simulation of formation stability and obstacle avoidance.

* Mean Formation Error: < 0.1m during steady flight.
* Success Rate: > 95% across randomized obstacle-dense environments.

#### Capstone Timeline

* Weeks 1 to 4: Proposal and Plan (Completed)
* Weeks 5 to 11: Core Development (Brain/Muscles) (Completed)
* Weeks 12 to 15: Stress Testing and Showcase Prep (Completed)
* Week 16: Capstone Festival Delivery (Completed April 2026)

## References

[^gatv2]: Brody, Alon, Yahav (2022). "How Attentive Are Graph Attention Networks?". *International Conference on Learning Representations (ICLR)*. [arXiv:2105.14491](https://arxiv.org/abs/2105.14491)
[^ppo]: Schulman, Wolski, Dhariwal, Radford, Klimov (2017). "Proximal Policy Optimization Algorithms". [arXiv:1707.06347](https://arxiv.org/abs/1707.06347)
[^minco]: Wang, Zhou, Xu, Gao (2022). "Geometrically Constrained Trajectory Optimization for Multicopters". *IEEE Transactions on Robotics* 38(5): 3259–3278. [doi:10.1109/TRO.2022.3160022](https://doi.org/10.1109/TRO.2022.3160022)
[^isaaclab]: Mittal, Yu, Yu, Liu, et al. (2023). "Orbit: A Unified Simulation Framework for Interactive Robot Learning Environments". *IEEE Robotics and Automation Letters* 8(6): 3740–3747. The framework that became NVIDIA Isaac Lab. [doi:10.1109/LRA.2023.3270034](https://doi.org/10.1109/LRA.2023.3270034)
