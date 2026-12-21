---
layout: project
title: "Rectifier"
card_image: "/assets/imgs/project/rectifier.svg?v=20261220"
description: "Using free data, can I build a strategy that beats buying and holding SPY after trading costs and taxes?"
status: "active"
status_detail: "Research in progress · Paper trading paused"
order: 1
project-tag: "rectifier"
tags: [rectifier, algorithmic-trading, backtesting, research]
tools:
  - name: "Python"
  - name: "VectorBT"
  - name: "TimescaleDB"
  - name: "Rust"
---

<figure>
  <img src="{{ '/assets/imgs/project/rectifier-data-coverage.png' | relative_url }}" width="1200" height="660"
       alt="Horizontal bars compare the original stock sample, the stocks found in both months, and the stocks with all four measures." />
  <figcaption>
    <strong>What a 99.8% match rate missed.</strong> In the June 30, 2023 sample, I found 3,326 of
    3,333 stocks in both May and June. Just 1,771 (53.1% of the original sample) had all four measures.
    <a href="{{ '/assets/imgs/project/rectifier-data-coverage.png' | relative_url }}">Open the full-size chart</a>.
    <a href="{% post_url 2026-12-20-what-a-99-8-percent-match-rate-missed %}">Read the data coverage write-up</a>.
  </figcaption>
</figure>

## Why I built it

I started ggTrader to automate trading. A bot can follow a bad rule just
as reliably as a good one. I’m still working on the rule.

I’m looking for a rule that still works on data I haven’t used to develop it.

## How I test an idea

<ol class="architecture-flow" aria-label="Rectifier research workflow">
  <li><strong>Build the historical sample</strong> A company that went out of business in June still belongs in the January test.</li>
  <li><strong>Check what I could have known</strong> A January trade can only use figures available in January. I also track which stocks disappear when I require complete records.</li>
  <li><strong>Compare with SPY</strong> Give the strategy and the S&amp;P 500 fund the same starting cash and dates. Compare what’s left after modeled costs and taxes and how far each portfolio fell along the way.</li>
  <li><strong>Save a fresh period for the final test</strong> Keep the results used to tune the rule, then check whether it holds up on dates the rule has never seen.</li>
</ol>

## Research roadmap

<div class="roadmap-track">
<div class="roadmap-phase is-complete">
<div class="phase-header">
<span class="phase-badge">First pass</span>
<span class="status-tag" data-status="complete"><span class="status-dot"></span>Complete</span>
</div>
<h3 class="phase-title">Sort through 67 ideas</h3>
<p class="phase-details">The two highest priorities were improvements to the way I test strategies. Neither was a trading rule.</p>
</div>
<div class="roadmap-phase is-active">
<div class="phase-header">
<span class="phase-badge">Data checks</span>
<span class="status-tag" data-status="active"><span class="status-dot"></span>In progress</span>
</div>
<h3 class="phase-title">Find out which stocks drop out</h3>
<p class="phase-details">I’m checking which companies I lose when I require complete records. I also need to know when each figure was public.</p>
</div>
<div class="roadmap-phase">
<div class="phase-header">
<span class="phase-badge">Next test</span>
<span class="status-tag" data-status="planned"><span class="status-dot"></span>Planned</span>
</div>
<h3 class="phase-title">Stress-test shortlisted portfolios</h3>
<p class="phase-details">I doubled the estimated trading costs in the SPY/GLD experiment. Next I’ll repeat that check on the shortlisted portfolios and SPY to see if it changes which portfolio I’d pick.</p>
</div>
</div>
