---
layout: project
title: "c0ldbleed"
date: 2026-12-20
card_image: "/assets/imgs/project/c0ldbleed-card.png"
description: "Part of GridAir. I’m modeling how an airliner takes hot air from the engines and cools it for the cabin, using public sources."
status: "semi-active"
order: 4
project-tag: "c0ldbleed"
tools:
  - name: "Python"
  - name: "OpenModelica"
---

![Line chart of simulated precooler outlet temperature across the reference mission, with the published control band and overheat thresholds marked.](/assets/imgs/project/ggbleed-mission.png)

In the reference simulation, the precooler outlet stays within the control band
during climb and cruise. It dips below the band at idle in descent.

The bleed air model follows hot, compressed air from the engine through a pressure
regulator and a precooler. I feed that outlet into the air conditioning pack model,
which cools the air further and removes moisture before it goes to the cabin.

- [Bleed air and precooler](/projects/ggbleed/)
- [Air conditioning pack](/projects/ggpack/)
