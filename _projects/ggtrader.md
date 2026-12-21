---
layout: project
title: "Rectifier"
image: "/assets/imgs/project/rectifier.svg"
description: "Using free data, can I build a strategy that beats buying and holding SPY after trading costs and taxes?"
objective: "Find a trading rule that still works on data I haven’t used to develop it."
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

## Why I built it

I started ggTrader to automate trading. A bot can follow a bad rule just
as reliably as a good one. I’m still working on the rule.

I use SPY, a fund that tracks the S&P 500, as the comparison. I give both
portfolios the same starting cash and the same dates. Once I account for trading
costs and taxes, how much money is left in each? How far did each fall along
the way?

## How I test an idea

If a company reported its results in March, a January trade can't use them.
If it went out of business in June, it still belongs in the January test.
I check both before I trust the results.

Once I've used a period to adjust a rule, I can't use that same period to
tell me how well it works on new data. I keep those results so I can see
what changed and why.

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
