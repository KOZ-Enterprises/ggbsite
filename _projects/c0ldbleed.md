---
layout: project
title: "c0ldbleed"
date: 2026-12-20
card_image: "/assets/imgs/project/c0ldbleed-card.png"
card_image_inset: true
description: "Part of GridAir. I’m modeling how an airliner takes hot air from the engines and cools it for the cabin, using public sources."
status: "semi-active"
order: 4
project-tag: "c0ldbleed"
tools:
  - name: "Python"
  - name: "OpenModelica"
---

## How the models connect

<ol class="architecture-flow" aria-label="Airflow from the engine to the cabin">
  <li><strong>Engine bleed air</strong> Hot, compressed air enters the bleed system from the engine compressor.</li>
  <li><strong>Bleed air model</strong> The model regulates the pressure and cools the air in the precooler.</li>
  <li><strong>Air conditioning pack model</strong> The pack uses the bleed model’s outlet as its inlet. It cools the air further and removes moisture.</li>
  <li><strong>Cabin supply</strong> The pack outlet represents the handoff of conditioned air to the cabin.</li>
</ol>

## Bleed air over a reference flight

<figure>
  <img src="{{ '/assets/imgs/project/ggbleed-mission.png?v=20261220' | relative_url }}" width="1350" height="780" loading="lazy"
       alt="Line chart of simulated precooler outlet temperature by flight phase, with the control band and upper limits marked." />
  <figcaption>
    The simulated outlet stays in the control band during climb and cruise. It dips below the band at idle in descent.
    <a href="{{ '/assets/imgs/project/ggbleed-mission.png?v=20261220' | relative_url }}">Open the full-size mission plot</a>.
  </figcaption>
</figure>

[Bleed air and precooler]({{ '/projects/ggbleed/' | relative_url }}) covers
the model, its checks against published limits, and the sources.

## Where the pack needs calibration

<figure>
  <img src="{{ '/assets/imgs/project/ggpack-validation.png?v=20261220' | relative_url }}" width="1350" height="990" loading="lazy"
       alt="Pack model deviations from two published ground cases, plotted by station in multiples of tolerance. Most temperature results are below the reference values." />
  <figcaption>
    Four of 19 accuracy checks are within tolerance. The comparison shows which pack stations still run cold in the ground cases.
    <a href="{{ '/assets/imgs/project/ggpack-validation.png?v=20261220' | relative_url }}">Open the full-size validation plot</a>.
  </figcaption>
</figure>

[Air conditioning pack]({{ '/projects/ggpack/' | relative_url }}) covers
the validation cases, the tolerances, and the calibration work ahead.
