# ORBIT — Real-Time Solar System

**The solar system at this exact moment.**
Real planet positions computed live from JPL orbital elements — not an animation loop.

### ▶ [Open the live demo](https://visu-07.github.io/project-orbit/)

![Live](https://img.shields.io/badge/LIVE-REAL%20TIME-0b0e13?style=flat-square)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-0b0e13?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-0b0e13?style=flat-square)
![Stars](https://img.shields.io/github/stars/visu-07/project-orbit?style=flat-square&color=0b0e13)

![ORBIT preview](public/preview.png)

## Features

- **Real-time positions** — every planet where it actually is, right now
- **Time travel** — jump to 1969, 2100, or any date; fast-forward and reverse
- **Realistic textures** — surface maps, Earth clouds, city lights on the night side,
  atmosphere glow, Saturn's rings, Milky Way sky
- **Live telemetry** — distance from Sun and Earth, light-travel time, orbital velocity
- **Next closest approach** and **Moon tonight** — phase, illumination, age
- **Live Space Center** — 【entity-ISS¦canonical_name=ISS】 position (also in 3D), solar wind particles, Kp index
  with aurora, nearest asteroid today, next eclipse, launch countdown, Voyager 1
- **【entity-NASA Astronomy Picture of the Day¦canonical_name=NOAA】**, updated daily
- **My Sky** — which planets are above your horizon right now, from your location
- **Cinematic tour**, constellations, ambient sound, shareable deep links (`?planet=Jupiter`)
- Asteroid belt, Kuiper belt, Pluto, Galilean moons, Titan, axial tilts, orbit trails

## Tech

- [Three.js](https://threejs.org) + TypeScript + Vite
- JPL approximate orbital elements (Kepler solver, J2000)
- Live data: NASA NeoWs / APOD, NOAA SWPC, wheretheiss.at, Launch Library 2
- Textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0

## Run locally

    npm install
    npm run dev

## Roadmap

- [ ] Black hole mode
- [ ] AR sky view
- [ ] Gravity sandbox
- [ ] Comet Halley

---

Built by [visu-07](https://github.com/visu-07).
If this made you look up at the sky, a ⭐ helps more people find it.
