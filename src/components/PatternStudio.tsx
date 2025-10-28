"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  createDefaultConfig,
  palettes,
  patternModes,
  PatternConfig,
  PatternMode,
  renderPattern,
} from "@/lib/patterns";

const CANVAS_SIZE = 720;

const formatNumber = (value: number, fractionDigits = 2) =>
  Number.parseFloat(value.toFixed(fractionDigits));

const describeConfig = (config: PatternConfig) => {
  const mode = patternModes.find((item) => item.id === config.mode);
  const density = config.detail > 18 ? "dense" : config.detail > 12 ? "balanced" : "minimal";
  const precision =
    config.precision > 0.9
      ? "micron-level accuracy"
      : config.precision > 0.75
        ? "tight symmetry"
        : "expressive looseness";
  const variance =
    config.variance < 0.2
      ? "stable rhythm"
      : config.variance < 0.45
        ? "controlled drift"
        : "wideband dispersion";

  return `${
    mode?.label ?? "Pattern"
  } agent configured for ${density} tessellations, ${precision}, and ${variance}.`;
};

const agentSteps = (config: PatternConfig) => {
  return [
    `Initialize deterministic seed ${config.seed} and color sequence (${config.palette
      .map((code) => code.toUpperCase())
      .join(", ")}).`,
    `Calibrate precision to ${Math.round(config.precision * 100)}% with stroke weight ${formatNumber(
      config.strokeWeight,
    )} px.`,
    `Resolve structural field for ${config.mode} mode with detail coefficient ${config.detail}.`,
    `Apply rotation offset ${formatNumber(config.rotation, 1)}° and variance ${formatNumber(
      config.variance,
      2,
    )}.`,
    config.showGuides ? "Render helper guides for alignment check." : "Render at production clarity.",
  ];
};

const normalizeRotation = (value: number) => {
  let rotation = value % 360;
  if (rotation > 180) rotation -= 360;
  if (rotation < -180) rotation += 360;
  return rotation;
};

export const PatternStudio = () => {
  const [config, setConfig] = useState<PatternConfig>(createDefaultConfig);
  const [pixelRatio, setPixelRatio] = useState<number>(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const updatePixelRatio = () => {
      setPixelRatio(window.devicePixelRatio ?? 1);
    };
    updatePixelRatio();
    window.addEventListener("resize", updatePixelRatio);
    return () => window.removeEventListener("resize", updatePixelRatio);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = pixelRatio;
    const size = CANVAS_SIZE;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const context = canvas.getContext("2d");
    if (!context) return;

    if ("resetTransform" in context && typeof context.resetTransform === "function") {
      context.resetTransform();
    } else {
      context.setTransform(1, 0, 0, 1, 0, 0);
    }
    context.scale(dpr, dpr);
    renderPattern(context, config);
  }, [config, pixelRatio]);

  const updateConfig = (partial: Partial<PatternConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  const randomizeSeed = () => {
    updateConfig({ seed: Math.floor(Math.random() * 99999) });
  };

  const randomizePalette = () => {
    updateConfig({ palette: palettes[Math.floor(Math.random() * palettes.length)] });
  };

  const downloadPattern = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `precision-pattern-${config.mode}-${config.seed}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const diagnostics = useMemo(() => describeConfig(config), [config]);
  const steps = useMemo(() => agentSteps(config), [config]);

  const handlePaletteClick = (palette: string[]) => {
    updateConfig({ palette });
  };

  const handleSlider = (field: keyof PatternConfig) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    const parsed =
      field === "precision" || field === "variance"
        ? Number.parseFloat(value)
        : field === "strokeWeight"
          ? Number.parseFloat(value)
          : Number.parseInt(value, 10);

    if (field === "rotation") {
      updateConfig({ rotation: normalizeRotation(parsed) });
      return;
    }
    updateConfig({ [field]: parsed } as Partial<PatternConfig>);
  };

  const handleModeChange = (mode: PatternMode) => {
    updateConfig({ mode });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/60 backdrop-blur">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-white">Pattern Maker Agent</h1>
            <p className="text-sm text-slate-300">
              Deterministic geometry synthesizer with precision-grade controls and live diagnostics.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={randomizeSeed}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              Re-seed
            </button>
            <button
              onClick={downloadPattern}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-950 transition hover:bg-emerald-400"
            >
              Export
            </button>
          </div>
        </header>

        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
          <canvas
            ref={canvasRef}
            className="block w-full bg-[conic-gradient(at_top_left,_#1f2937,_#0f172a)]"
            aria-label="Generated pattern preview"
          />
        </div>

        <p className="text-sm text-slate-300">{diagnostics}</p>
        <div className="flex flex-wrap gap-2 text-xs text-slate-400">
          <span className="rounded-full border border-slate-700 px-3 py-1">Seed #{config.seed}</span>
          <span className="rounded-full border border-slate-700 px-3 py-1">
            Precision {Math.round(config.precision * 100)}%
          </span>
          <span className="rounded-full border border-slate-700 px-3 py-1">
            Detail coeff {config.detail}
          </span>
          <span className="rounded-full border border-slate-700 px-3 py-1">
            Variance {formatNumber(config.variance, 2)}
          </span>
          <span className="rounded-full border border-slate-700 px-3 py-1">
            Rotation {formatNumber(config.rotation, 1)}°
          </span>
        </div>
      </section>

      <aside className="space-y-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/60 backdrop-blur">
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Pattern Modes
            </h2>
            <button
              onClick={randomizePalette}
              className="rounded-md border border-slate-700 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              Shuffle Palette
            </button>
          </div>

          <div className="grid gap-2">
            {patternModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => handleModeChange(mode.id)}
                className={`flex w-full items-start justify-between rounded-xl border px-3 py-2 text-left transition ${
                  config.mode === mode.id
                    ? "border-emerald-400/60 bg-emerald-400/10 text-white"
                    : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white"
                }`}
              >
                <span>
                  <span className="block text-sm font-semibold uppercase tracking-wide">{mode.label}</span>
                  <span className="block text-xs text-slate-400">{mode.description}</span>
                </span>
                <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-emerald-300">
                  {config.mode === mode.id ? "ACTIVE" : "ENABLE"}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Palette</h2>
          <div className="grid gap-3">
            {palettes.map((palette, index) => (
              <button
                key={index}
                onClick={() => handlePaletteClick(palette)}
                className={`flex items-center gap-2 rounded-xl border p-2 transition ${
                  palette === config.palette
                    ? "border-emerald-400/60 bg-emerald-400/10"
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-600"
                }`}
                aria-label={`Palette ${index + 1}`}
              >
                <div className="flex flex-1 overflow-hidden rounded-lg">
                  {palette.map((color) => (
                    <span key={color} className="h-8 flex-1" style={{ backgroundColor: color }} />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Controls</h2>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
              Detail
              <span className="font-mono text-slate-200">{config.detail}</span>
            </label>
            <input
              type="range"
              min={6}
              max={28}
              value={config.detail}
              onChange={handleSlider("detail")}
              className="range"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
              Precision
              <span className="font-mono text-slate-200">{formatNumber(config.precision, 2)}</span>
            </label>
            <input
              type="range"
              min={0.4}
              max={1}
              step={0.01}
              value={config.precision}
              onChange={handleSlider("precision")}
              className="range"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
              Variance
              <span className="font-mono text-slate-200">{formatNumber(config.variance, 2)}</span>
            </label>
            <input
              type="range"
              min={0}
              max={0.9}
              step={0.01}
              value={config.variance}
              onChange={handleSlider("variance")}
              className="range"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
              Rotation
              <span className="font-mono text-slate-200">{formatNumber(config.rotation, 1)}°</span>
            </label>
            <input
              type="range"
              min={-180}
              max={180}
              step={0.5}
              value={config.rotation}
              onChange={handleSlider("rotation")}
              className="range"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
              Stroke Weight
              <span className="font-mono text-slate-200">{formatNumber(config.strokeWeight, 2)}</span>
            </label>
            <input
              type="range"
              min={0.4}
              max={3}
              step={0.05}
              value={config.strokeWeight}
              onChange={handleSlider("strokeWeight")}
              className="range"
            />
          </div>

          <label className="flex items-center gap-3 text-xs uppercase tracking-wide text-slate-300">
            <input
              type="checkbox"
              checked={config.showGuides}
              onChange={(event) => updateConfig({ showGuides: event.target.checked })}
              className="h-4 w-4 rounded border border-slate-600 bg-slate-900 text-emerald-400"
            />
            Enable precision guides
          </label>
        </section>

        <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
            Agent Checklist
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {steps.map((step, index) => (
              <li key={index} className="flex gap-2">
                <span className="mt-0.5 h-1.5 w-1.5 flex-none rounded-full bg-emerald-400" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
};
