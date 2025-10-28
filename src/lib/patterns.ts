import { createSeededRandom, pick, RandomSource } from "./random";

export type PatternMode = "radial" | "lattice" | "flow";

export interface PatternConfig {
  mode: PatternMode;
  palette: string[];
  background: string;
  detail: number;
  precision: number;
  rotation: number;
  variance: number;
  seed: number;
  strokeWeight: number;
  showGuides: boolean;
}

export const palettes: string[][] = [
  ["#0b0f19", "#f15bb5", "#fee440", "#00bbf9", "#00f5d4"],
  ["#16161a", "#7f5af0", "#2cb67d", "#94a1b2", "#fffffe"],
  ["#1b1e2b", "#fa5560", "#ffd868", "#7ed07e", "#76c1ff"],
  ["#10100f", "#f05454", "#30475e", "#c4fb6d", "#fcf7f8"],
  ["#091540", "#7692ff", "#abd2fa", "#38b000", "#f9c74f"],
];

export const patternModes: { id: PatternMode; label: string; description: string }[] = [
  {
    id: "radial",
    label: "Radial Mandala",
    description: "Precision rosettes built from mirrored segments.",
  },
  {
    id: "lattice",
    label: "Isometric Lattice",
    description: "Layered triangular grid with micro-alignment control.",
  },
  {
    id: "flow",
    label: "Vector Flow",
    description: "Streamlines guided by a deterministic field solver.",
  },
];

const TAU = Math.PI * 2;

const withContext = (
  ctx: CanvasRenderingContext2D,
  fn: (ctx: CanvasRenderingContext2D) => void,
) => {
  ctx.save();
  fn(ctx);
  ctx.restore();
};

const drawRadial = (ctx: CanvasRenderingContext2D, cfg: PatternConfig, random: RandomSource) => {
  const centerX = ctx.canvas.width / 2;
  const centerY = ctx.canvas.height / 2;
  const radius = Math.min(centerX, centerY) * 0.9;
  const segments = Math.max(6, Math.round(cfg.detail * 1.5));
  const layers = Math.max(3, Math.round(cfg.detail / 2));
  const step = radius / layers;
  ctx.translate(centerX, centerY);
  ctx.rotate((cfg.rotation / 180) * Math.PI);

  for (let layer = 1; layer <= layers; layer++) {
    const layerRadius = layer * step;
    const color = pick(cfg.palette, random);
    const jitter = (1 - cfg.precision) * step * 0.4;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * TAU;
      const nextAngle = ((i + 1) / segments) * TAU;
      const offset = (random() - 0.5) * jitter;

      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = cfg.strokeWeight;
      ctx.globalAlpha = 0.85;

      const x1 = Math.cos(angle) * (layerRadius + offset);
      const y1 = Math.sin(angle) * (layerRadius + offset);
      const x2 = Math.cos(nextAngle) * (layerRadius + offset);
      const y2 = Math.sin(nextAngle) * (layerRadius + offset);

      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(
        (x1 + x2) / 2 + offset * Math.cos(angle),
        (y1 + y2) / 2 + offset * Math.sin(angle),
        x2,
        y2,
      );
      ctx.stroke();

      if (cfg.detail > 12) {
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.65;
        const petalRadius = layerRadius * 0.6 + offset * 0.4;
        const petals = Math.max(3, Math.round(cfg.detail / 3));
        for (let p = 0; p < petals; p++) {
          const theta = angle + (p / petals) * (nextAngle - angle);
          const px = Math.cos(theta) * petalRadius;
          const py = Math.sin(theta) * petalRadius;
          ctx.moveTo(0, 0);
          ctx.lineTo(px, py);
        }
        ctx.fill();
      }
    }
  }

  if (cfg.showGuides) {
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = "#ffffff";
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
};

const drawLattice = (ctx: CanvasRenderingContext2D, cfg: PatternConfig, random: RandomSource) => {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const baseStep = Math.max(30, 140 - cfg.detail * 5);
  const precisionFactor = 1 - cfg.precision * 0.4;
  const variance = cfg.variance * 0.5;
  const offset = (random() - 0.5) * baseStep * variance;

  const drawTriangle = (x: number, y: number, size: number, inverted: boolean) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size / 2, inverted ? y + size * precisionFactor : y - size * precisionFactor);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  ctx.translate(offset, height * 0.1);
  ctx.rotate((cfg.rotation / 360) * Math.PI);

  for (let y = -baseStep; y < height + baseStep; y += baseStep) {
    for (let x = -baseStep; x < width + baseStep; x += baseStep) {
      const color = pick(cfg.palette, random);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = cfg.strokeWeight;

      drawTriangle(x, y, baseStep, false);
      drawTriangle(x + baseStep / 2, y, baseStep, true);

      if (cfg.detail > 14) {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = pick(cfg.palette, random);
        ctx.strokeStyle = ctx.fillStyle;
        drawTriangle(x + baseStep / 4, y + baseStep / 4, baseStep / 2, true);
      }
    }
  }

  if (cfg.showGuides) {
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += baseStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += baseStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }
};

const drawFlow = (ctx: CanvasRenderingContext2D, cfg: PatternConfig, random: RandomSource) => {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const resolution = Math.max(12, Math.round(cfg.detail * 1.2));
  const streamlineLength = Math.round(80 + cfg.detail * 8);
  const step = Math.max(3, 10 - cfg.precision * 8);

  const field = (x: number, y: number) => {
    const scale = 0.002 + cfg.variance * 0.004;
    const angle =
      Math.sin((x + cfg.seed) * scale) +
      Math.cos((y - cfg.seed) * scale) +
      Math.sin((x + y) * scale * 0.5);
    return angle * Math.PI;
  };

  for (let i = 0; i < resolution * 2; i++) {
    const color = pick(cfg.palette, random);
    let x = random() * width;
    let y = random() * height;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = cfg.strokeWeight;
    ctx.globalAlpha = 0.45 + cfg.precision * 0.5;

    for (let s = 0; s < streamlineLength; s++) {
      const angle = field(x, y);
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;

      if (x < -50 || x > width + 50 || y < -50 || y > height + 50) {
        break;
      }
      ctx.lineTo(x, y);

      if (cfg.variance > 0.2 && s % 25 === 0) {
        ctx.globalAlpha *= 0.97;
      }
    }
    ctx.stroke();
  }

  if (cfg.showGuides) {
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = "#ffffff";
    ctx.setLineDash([4, 12]);
    ctx.strokeRect(0, 0, width, height);
    ctx.setLineDash([]);
  }
};

export const renderPattern = (ctx: CanvasRenderingContext2D, config: PatternConfig) => {
  ctx.save();
  ctx.fillStyle = config.background;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  const random = createSeededRandom(config.seed);

  withContext(ctx, (context) => {
    switch (config.mode) {
      case "radial":
        drawRadial(context, config, random);
        break;
      case "lattice":
        drawLattice(context, config, random);
        break;
      case "flow":
        drawFlow(context, config, random);
        break;
    }
  });
};

export const createDefaultConfig = (): PatternConfig => ({
  mode: "radial",
  palette: palettes[0],
  background: "#05070d",
  detail: 12,
  precision: 0.85,
  rotation: 0,
  variance: 0.35,
  seed: Math.floor(Math.random() * 10_000),
  strokeWeight: 1.6,
  showGuides: false,
});
