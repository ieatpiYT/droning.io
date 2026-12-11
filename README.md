# DRONING.IO

> A 2D top-down multiplayer drone warfare game, .io style. Fly. Scout. Crash into people. Try to survive.

![status](https://img.shields.io/badge/status-early%20prototype-orange) ![type](https://img.shields.io/badge/genre-io%20%2F%20battle%20arena-blueviolet) ![phase](https://img.shields.io/badge/design-pre--production-red)

---

## What is Droning.io?

**Droning.io** is an open-world, top-down, multiplayer .io game inspired by *Agar.io* and *Moomoo.io* — but instead of growing a blob, you fly a drone. The camera follows your drone as it takes off, and crashing it into other players takes them out.

This is a work-in-progress prototype. Mechanics are still being designed and everything below is subject to change (possibly violently).

## Architecture

```mermaid
flowchart LR
    subgraph CLIENT["Browser Client (PixiJS)"]
        INPUT["Input: WASD / Mouse"]
        RENDER["Renderer"]
        PRED["Client Prediction"]
    end
    subgraph SERVER["Game Server (Node)"]
        ROOM["Match Room (1v1, 50-player lobbies)"]
        SIM["Authoritative Simulation"]
        NET["Region-of-Interest Netcode"]
    end
    MATCH["Matchmaking Server"]
    DB[("Match History DB")]

    INPUT --> PRED --> NET
    NET <-->|"state deltas (~20 Hz)"| SIM
    SIM --> NET --> RENDER
    MATCH --> ROOM
    ROOM --> SIM
    SIM --> DB
```

## Drone Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Grounded: spawn
    Grounded --> Airborne: launch
    Airborne --> Crashed: collision / ram
    Crashed --> Grounded: return to outpost
    Grounded --> [*]: no drones left
```

## Core Concept

- **Fly a drone** — control it around a large shared map
- **Crash kills** — ram another player's drone to destroy it
- **Camera focus** — the view tracks your drone while it's airborne
- **Limited supply** — you don't have infinite drones; every launch is a decision
- **Replenish** — your outpost slowly refills your drone stock

## Controls (planned)

| Input | Action |
| --- | --- |
| `WASD` | Move your character |
| `Mouse` | Aim / steer the drone (under discussion) |
| `Click` | Launch / pilot the drone |

## The Vision

- One open map, .io-style free-for-all
- Multiple drone types with different flight characteristics
- Crashing, collisions, and aerial ambushes as the core skill expression
- Outposts as resupply points and risk/reward targets

## Roadmap

- [x] Game concept
- [ ] Single-player movement prototype
- [ ] Drone flight + camera follow
- [ ] Crash-into-player mechanic
- [ ] Drone inventory + outpost resupply
- [ ] Multiplayer netcode
- [ ] Balance pass (how many drones is too many drones)

## Tech Stack

- **Rendering:** PixiJS
- **Netcode:** WebSocket / WebRTC (TBD)
- **Server:** TBD
- **Database:** TBD

## Getting Started

Not playable yet. Check back here when the first prototype drops.

## Design Notes

The hard problems being worked through right now:

- **Realism vs. fun** — a respawning supply should feel earned, not spawned out of nowhere
- **Map size** — enough space for 50 concurrent players without everyone clumping
- **Network load** — region-of-interest updates (only send what a player can see) instead of flooding every client

## Contributing

This is a solo pre-production project. Ideas, feedback, and roasts about the balancing are all welcome.

## License

TBD

---
