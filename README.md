## Pattern Maker Agent

Agent-grade geometric pattern designer with deterministic controls, built on Next.js 14 and Tailwind CSS. Configure the rendering agent, explore precision sliders, and export high-resolution patterns straight from the browser.

### Local Development

Install dependencies (Yarn is pre-configured):

```bash
yarn dev
```

Visit [http://localhost:3000](http://localhost:3000) to control the pattern engine.

### Key Features

- Deterministic seeded drawings for reproducible results.
- Three precision-tuned pattern solvers (radial, lattice, flow field).
- Palette orchestrator with quick shuffle and export.
- Agent checklist detailing each rendering step.

### Build

```bash
yarn build
```

### Deploy

Ready for `vercel deploy --prod` targeting `agentic-039b7704`.
