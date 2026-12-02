---
title: "Picking a steering command every 20 ms with MPPI"
date: 2026-11-20
description: "How model predictive path integral control works, why it fits a GPU so well, and what it takes to move it from NumPy to a CUDA kernel."
topic: "control · gpu"
cover: "/assets/img/mppi-lap.jpg"
# Placeholder post written to test the blog layout: visible with npm run dev only.
draft: true
---

> **Placeholder post.** This article was written to try out the blog layout. The
> numbers in square brackets are blanks to fill in.

A car-like vehicle racing around a track has to pick its next command every 20 ms.
Classical model predictive control solves an optimisation problem at each step:
find the sequence of commands that minimises a cost over the next second or so,
apply the first one, and start again. MPPI (model predictive path integral
control) takes a different route: instead of solving, it **samples**.

## The idea in three steps

At every control step:

1. Take the current best guess of the command sequence and add noise to it, a
   thousand times over.
2. Roll each noisy sequence through the vehicle model and score the trajectory it
   produces: distance to the centre line, speed, staying on the track.
3. Average the sequences, each weighted by `exp(−cost/λ)`. Good trajectories
   count a lot, bad ones almost nothing.

The first command of the averaged sequence goes to the car; the rest, shifted by one
step, becomes the next guess.

```python
noise = rng.normal(0, sigma, size=(K, T, 2))      # K rollouts, T steps
U = u_nominal[None] + noise
costs = rollout_costs(x0, U)                      # (K,)
w = np.exp(-(costs - costs.min()) / lam)
u_nominal = (w[:, None, None] * U).sum(0) / w.sum()
```

There is no gradient, no solver and no assumption that the cost is smooth: walls,
penalties and discontinuities are fine. The price is that you need many samples.

## Two models of the same car

I first used a kinematic bicycle model: position, heading and speed, with the
steering angle setting the curvature. It is cheap and good enough at low speed.
At racing speed, the tyres slip and the kinematic model starts lying, so the
second version uses a dynamic model with tyre forces. Each rollout gets more
expensive, which is exactly where the number of samples starts to hurt.

## Why it belongs on a GPU

The thousand rollouts are independent: each one only needs the current state and
its own noise. That is the shape of problem a GPU is built for. One thread per
rollout, the model integrated step by step in registers, and a single reduction at
the end for the weighted average.

In NumPy, [N] rollouts take about [time] ms per step. The goal is **8,192
rollouts inside the 20 ms budget**, with a hand-written CUDA kernel profiled in
Nsight.

## What comes next

- Write the kernel and check it against the NumPy version, rollout by rollout.
- Profile it: memory layout of the noise, occupancy, and how much time the
  reduction takes.
- Compare the result with an established baseline on the same track.

---

The code is on [GitHub](https://github.com/arthurfou/edge-mppi), and the [project page](/projects/#p-mppi)
has a video of one lap.
