# ORBIT — Universe Simulator

An interactive, browser-based 3D solar-system explorer built with **Three.js**, **TypeScript**, and **Vite**.

> Educational visualization: planetary sizes, distances, and orbital periods are intentionally simplified for readability. This is not a precision astronomy or ephemeris tool.

## Features

- Interactive 3D solar-system scene with eight planets and a star field
- Camera orbit, zoom, and planet focus
- Animated orbital motion with pause, reset, and time-scale controls
- Toggle orbital paths, star field, and planet labels
- Responsive mission-control interface
- Runs locally in your browser; no account or cloud upload required

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Controls

| Action | Control |
|---|---|
| Rotate view | Drag |
| Zoom | Mouse wheel / trackpad |
| Focus a planet | Click a planet or use the body list |
| Pause / resume | Pause button |
| Change simulation speed | `−` / `+` |
| Reset simulation clock | Reset button |

## Project structure

```text
project-orbit/
├── index.html
├── src/
│   ├── main.ts
│   └── style.css
├── package.json
└── tsconfig.json
```

## Roadmap

- [ ] Physically based orbital integration
- [ ] Planet detail panels with sourced astronomy data
- [ ] Moon and asteroid-belt visualization
- [ ] Save and load custom systems
- [ ] Accessibility improvements and keyboard camera controls
- [ ] Unit tests for simulation math

## Contributing

Issues and pull requests are welcome. For substantial changes, open an issue first to discuss the proposal.

## License

MIT — see [LICENSE](LICENSE).
