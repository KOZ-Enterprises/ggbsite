---
layout: post
title: "GridRunner and the 10 mm bump"
description: "I started the evening measuring screws and ended it trying to figure out how much weight was left on one tire."
date: 2027-01-02
tags: [rover, hobby-projects, docker]
project-tag: rover
project-title: "GridRunner"
project-url: "/projects/rover/"
---

I started the evening laying screws against a ruler to see what I had on hand for [GridRunner](https://github.com/garykuepper/ggGridRunner), my four-wheel-steering rover. By the time I called it a night, I was trying to figure out why one tire was barely touching the ground going over a 10 mm bump.

I should probably mention that the bump was in [OpenModelica](https://openmodelica.org/), since I'm still calibrating the printer.

<!--more-->

<figure>
  <img src="/assets/imgs/posts/gridrunner/assembly.png" alt="GridRunner assembly in FreeCAD showing the four independent wheel modules, cross braces and central electronics deck." width="100%">
  <figcaption>I wanted the rover to look a little like an F-117, which probably explains why I kept adding chamfers.</figcaption>
</figure>

## Why I switched from Onshape to FreeCAD

One of the things I really liked about [Onshape](https://www.onshape.com/en/) was that I could leave the assembly open in a browser and watch the AI agent make changes to the rover while we worked through the design. What I hadn't accounted for was how quickly I'd burn through API credits going back and forth on something like the suspension.

Since I already had a server at home, I figured I'd see how much of the engineering work I could run locally and still have that same view in my browser. I ended up running [FreeCAD](https://www.freecad.org/) in [Docker](https://docs.docker.com/learn/content/what-is-a-container/), so now the browser connects to a desktop running the native FreeCAD assembly.

<figure>
  <img src="/assets/imgs/posts/gridrunner/workflow.svg" alt="FreeCAD geometry feeds the slicer for print paths, Gmsh and CalculiX for stress analysis, and OpenModelica for suspension dynamics." width="100%">
  <figcaption>I can change a shock mount in the assembly and use its new location to check both the load on the tower and how the suspension moves.</figcaption>
</figure>

For example, when I started wondering how much a cross brace between the shock towers would help, I could ask the agent to add one, rerun the same load case and put the stress plots side by side. The agent edits the [Python](https://www.python.org/) script that builds the assembly, then runs [Gmsh](https://gmsh.info/) to generate the mesh and [CalculiX](https://www.calculix.de/) to figure out how the loads move through the parts.

I even set up [Cascadia PLM](https://github.com/Cascadia-PLM/Cascadia-App) on the server to keep track of revisions and bills of materials, although I still have to check the rover in.

The CAD, slicing and simulations all run locally. The AI side depends on which model I'm using, since a hosted model can receive the prompts, files and tool output I share with it.

## Why I cut wheel travel from 35 to 25 mm

I was aiming for 35 mm of wheel travel until I modeled the encoder board on the back of the motor and swept the steering and suspension together.

<figure>
  <img src="/assets/imgs/posts/gridrunner/travel.svg" alt="The first fit check covers 10 mm down and 15 mm up. The original target extended to 25 mm up, beyond a steering interference at about 21 mm." width="100%">
</figure>

- **With the plug facing forward**, the steering link hits the encoder board when the wheel turns about 16° outward and moves 21 mm up from ride height.
- **For the first fit check**, I'll try 10 mm down and 15 mm up. That leaves me room to see how the six wires bend as the wheel turns.

## What happens when I turn the wheel and hit a bump?

I got a little sidetracked here because I wanted my own GaryGigabytes drawing format in FreeCAD. I went back and forth on a black background until I saw how much easier it was to follow the linkage on white. The logo got to keep its little black square.

<figure>
  <a href="/assets/imgs/posts/gridrunner/GridRunner_SW01.pdf"><img loading="lazy" style="aspect-ratio: 1800 / 1273" src="/assets/imgs/posts/gridrunner/GridRunner_SW01.png" alt="Top view of the front left tire at straight ahead, 46° outward and 43° inward, with the steering link and pin paths alongside." width="100%"></a>
  <figcaption><a href="/assets/imgs/posts/gridrunner/GridRunner_SW01.pdf">SW-01 · Steering sweep (PDF)</a> · At ride height the front left wheel sweeps through 89°. The shaded area shows how much room the tire takes up along the way.</figcaption>
</figure>

Looking at the suspension from the front, you can see why I can get 25 mm of wheel travel out of a shock with 20 mm of stroke. The shock attaches partway down the upper arm, so its mounting point moves a lot less than the wheel does.

<figure>
  <a href="/assets/imgs/posts/gridrunner/GridRunner_SW02.pdf"><img loading="lazy" style="aspect-ratio: 1800 / 1273" src="/assets/imgs/posts/gridrunner/GridRunner_SW02.png" alt="Front view with the wheel 10 mm down in blue, at ride height in black and 15 mm up in red. Shock length ranges from 99.95 to 90.13 mm." width="100%"></a>
  <figcaption><a href="/assets/imgs/posts/gridrunner/GridRunner_SW02.pdf">SW-02 · Suspension sweep (PDF)</a> · That whole sweep uses 9.82 mm of shock stroke. At full droop I’m only 0.05 mm shy of the extended length in the listing, which gives me a pretty good reason to measure it myself.</figcaption>
</figure>

Of course, I doubt I'll manage to hit every bump with the wheels pointed straight ahead, so I checked **2,340 combinations of steering angle and wheel travel**. I ended up trimming the upper arm to clear the rim when the wheel was hanging all the way down and turned all the way out.

<figure>
  <a href="/assets/imgs/posts/gridrunner/GridRunner_SW03.pdf"><img loading="lazy" style="aspect-ratio: 1800 / 1273" src="/assets/imgs/posts/gridrunner/GridRunner_SW03.png" alt="Clearance map and a section through the rim and relieved upper arm at 46° outward steering and 10 mm of droop." width="100%"></a>
  <figcaption><a href="/assets/imgs/posts/gridrunner/GridRunner_SW03.pdf">SW-03 · Combined sweep, Rev B (PDF)</a> · After the change I have 1.21 mm between the rim and the upper arm in CAD. I still need to check that gap on the printed parts with the wiring in place.</figcaption>
</figure>

## What one cross brace buys me

I reworked the arms, knuckle and carrier so I could spend less time digging supports out of pivot holes. For the stress analysis, we used the slicer's toolpaths to estimate where the ABS goes and gave the layers different properties depending on load direction.

I wanted to see how much of a bump on the left side the right tower could help carry if I connected the two at the top.

<div class="stockpile-example">
<figure>
  <img src="/assets/imgs/posts/gridrunner/stressoriginal.png" alt="Stress concentrated around the loaded tower with the opposite tower unloaded." width="100%">
  <figcaption>Original carriers. Only one side takes the bump.</figcaption>
</figure>
<figure>
  <img src="/assets/imgs/posts/gridrunner/stresstied.png" alt="A cross brace connects the towers and transfers load to the opposite carrier." width="100%">
  <figcaption>Braced carriers. The other tower now shares the load.</figcaption>
</figure>
</div>

Adding the brace and mounting pads **reduced the stress I was tracking in the loaded tower by about 41%** in the simulation.

- I applied 1 N on one side in both models.
- Both plots run from dark purple at 0 MPa through red at 0.09 MPa and above.
- Tower stress fell from 0.071 to 0.042 MPa at the 95th percentile of maximum principal stress.

I used the 95th percentile so one hot spot at a bolt hole wouldn't settle the argument. The model assumes tight joints. I still owe the printed parts a physical test.

## The 10 mm bump

The shocks mount partway along the upper arms. At ride height, 1 mm of wheel travel moves the shock about **0.39 mm**.

- **100 mm** between the mounting holes, per the listing
- **80 mm** fully compressed, measured on the bench
- **20 mm** of shock stroke

I took the pivot locations from FreeCAD and ran one corner of the rover over a rounded bump 150 mm long at 1 m/s in OpenModelica. I started with 30, 60 and 120 N·s/m, then went looking for a number I could tie back to an actual RC car design.

I found a worked example from Jönköping University that put the target at **34.9 N·s/m** for an oil-filled shock on a 1:10 RC car.[^damper] I rounded that to 35 and added runs at 31 and 45 to see how sensitive the rover was to damping in that range. **I still need to measure my shocks.** The masses, spring rate and tire stiffness are estimates too.

<figure>
  <a href="/assets/imgs/posts/gridrunner/response.png"><img src="/assets/imgs/posts/gridrunner/response.png" alt="On the 5 mm bump, settling times were 0.97, 0.96, 0.85, 0.64, 0.43 and 0.20 seconds at 30, 31, 35, 45, 60 and 120 N·s/m respectively. On the 10 mm bump, the 35 run stops at the droop limit and the 120 run nearly unloads the tire." width="100%"></a>
  <figcaption>I timed how long the body took to settle within half a millimeter of ride height after the bump. The lower plot shows three of the six runs on the taller bump. The shaded area marks when the tire was on the bump.</figcaption>
</figure>

If I'd only looked at the **5 mm bump**, I would've picked 120 N·s/m. The body settled in 0.20 seconds, more than four times as fast as it did at 35. Once I doubled the bump height, I was a lot more interested in what was happening at the tire.

- **30, 31, 35 and 45 N·s/m** all hit the model's 10 mm droop limit. That's as far down as I let the wheel travel relative to the body, so the simulation stops there.
- **60 N·s/m** made it through the bump with a minimum tire load of 1.44 N.
- **120 N·s/m** dropped the tire load from 8.29 N to **0.26 N**.

So the setting I would've picked based on how little the body bounced left the tire carrying just **3% of its resting load** at one point.

## What I still need to measure

I can get the spring rate with a kitchen scale and a ruler, but the scale won't tell me how much the shock resists motion. Here's what I'm going to try.

1. Check whether the shocks came filled with oil and record the collar position.
2. Compress a shock a few millimeters at a time and let the scale reading settle at each step. The change in force divided by the change in compression gives me the spring rate.
3. Film the rebound with a known mass and use the measured spring rate to estimate damping. Then I'll run both bumps again.

## References

[^damper]: Cenanovic (n.d.). "10.17 Dampers". *Applied Mechanics*. Jönköping University, Example 1. [The shock absorbers of an RC car](https://mechanics.ju.se/MachineElements/dampers.html#sec-damper-ex1)
