---
layout: post
title: "What a 99.8% match rate missed"
description: "I had a much easier time finding the stocks than I did finding the information I needed to do anything with them."
date: 2026-12-20
tags: [rectifier, algorithmic-trading, backtesting, research]
project-tag: rectifier
project-title: "Rectifier"
project-url: "/projects/ggtrader/"
---

I've been working on Rectifier, my algorithmic trading project, trying to figure out if I'd be any better off after costs and taxes than if I'd just bought SPY and left it alone.

<!--more-->

One of the 67 ideas I looked into was whether stocks go up when several strategies start buying them around the same time. To see what changed in June, I needed May's data as well.

Of the 3,333 stocks I checked on June 30, 2023, I found 3,326 in both months. For free data, a 99.8% match sounded pretty good until I looked at what actually matched.

Once I required all four sample measures, including asset growth and share issuance, I was down to 1,771 stocks (53.1%). Now I'm curious how many smaller companies I inadvertently screened out.

## What if my trading costs are off?

I also simulated splitting $10,000 between SPY, an S&P 500 fund (80%), and GLD, a gold fund (20%). Rebalancing monthly from 2019-01-04 through 2026-12-15 put me $52.42 ahead of holding SPY alone after modeled taxes and trading costs of 0.10% per trade.

Doubling the costs put me $1.45 behind, but leaving out my estimate of GLD's 2026 gold sales to cover expenses put me $5.24 ahead.

I've already used these dates, so it'll take a little more than $5.24 to convince me I've found an edge.
