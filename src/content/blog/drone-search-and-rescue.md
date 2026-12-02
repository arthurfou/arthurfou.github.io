---
title: "A weekend teaching a drone to find someone"
date: 2026-11-30
description: "A hackathon on autonomous search and rescue: a classical planner, reinforcement learning agents trained in parallel, and what we want to try next with behavior cloning."
topic: "robotics · hackathon"
cover: "/assets/img/drone-sar.jpg"
# Skeleton written before the anecdotes: fill the [brackets], then set draft: false.
draft: true
---

> **Draft.** The structure and the technical parts are in place; the brackets are
> waiting for the stories from the weekend.

[Opening anecdote: the moment the weekend started, how the team formed, first
reaction to the challenge.]

## The challenge

Someone is in distress somewhere in a forest, a village or a ruined area. A first
report gives their last known position, but the coordinates are stale and imprecise.
The drone has to take it from there on its own: find the person again, and reach them
without hitting anything on the way.

In the simulator, the person is an orange box hidden in a 700 × 700 m arena: under
trees, against walls, in alleys. The drone enters 250 m away. It gets what an onboard
computer would get, and nothing more:

- a detector that reports a bounding box when the target is in view, and misses it
  now and then;
- a noisy depth camera, 40 m of range;
- an IMU, and an odometry that drifts as it flies;
- 30 times per second, it answers with four RC sticks: roll, pitch, yaw, throttle.

Touching anything else, flying out of the arena or running out of the 120 s ends the
flight. And the final evaluation runs on maps we never saw.

![The drone's first view after its climb: the village from above, the search zone ahead](/assets/img/drone-sar-dive.jpg)

## First, a classical pipeline

[Why we started there: what we knew, who took which part.]

The first agent is built from parts you can debug one by one:

- **State estimation** from the IMU and the odometry, since there is no exact
  position.
- **A voxel map**, filled by casting the depth image from the estimated camera pose.
- **A start manoeuvre**: climb, then dive nose-down toward the search zone, to see as
  much ground as possible early.
- **Frontier exploration**: go to the nearest boundary between seen and unseen space,
  ranked by geodesic distance rather than straight-line distance, so walls count.
- **Guidance**: a corridor of free voxel boxes along the path, and a small MPC that
  keeps the drone inside it. When stuck, a graded escape: re-plan, scan, climb.
- **Pursuit**: once the target is seen, the camera locks on it and the drone strikes.

![The target is in sight: mode switches to pursuit, the map on the right shows the path flown](/assets/img/drone-sar-target.jpg)

[Anecdote: the first flight that worked, or the most absurd crash.]

## In parallel, reinforcement learning

[Who worked on it, how many machines, the nights of training.]

Same simulator, same sensors, but the policy is a network trained with PPO. Its
inputs are not raw images: a "belief state" built each step from the observations, with
a reduced depth image, a local map around the drone, a coarse global map of what has
been seen, and a vector with the detection, the estimated target position and the
drone's state.

We tried a single network that does everything, then split the job in two: an
**explorer** that searches, and an **approach agent** that takes over at the first
detection and hands back control if the target is lost for more than 4 s. On held-out
box positions, the best pair reaches the target in 83% of 102 flights. That figure is
optimistic: the four maps themselves were seen in training, and we picked the best
checkpoints on those same flights.

[Anecdote: a policy learning something unexpected, a reward that backfired.]

## One flight, end to end

<video src="/assets/img/drone-sar-run.mp4" poster="/assets/img/drone-sar-dive.jpg" controls muted playsinline preload="none" width="992" height="480"></video>

One flight of the classical agent in the village: the onboard camera and the flight
state on the left, the map it builds on the right. It climbs, dives toward the search
zone, explores, spots the target, and strikes it after 42 s.

![Success: the drone touches the target](/assets/img/drone-sar-success.jpg)

## What we presented

[The pitch, the jury, the result, what other teams did.]

## What comes next: behavior cloning

[What we want to clone, from which demonstrations, and why: for example, to give
reinforcement learning a better starting point than random flight.]

## What I take away from it

[Two or three lessons from the weekend.]

---

The code is on [GitHub](https://github.com/arthurfou/drone-search-and-rescue), and the
[project page](/projects/#p-drone) has the video.
