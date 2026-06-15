import { useEffect, useRef, useCallback } from "react";
import { useArtStore } from "@/store/useArtStore";
import { drawFractalTree } from "@/generators/fractalTree";
import { drawRecursiveCircles } from "@/generators/recursiveCircles";
import { drawFlowField } from "@/generators/flowField";
import { drawRandomParticles } from "@/generators/randomParticles";
import { colorSchemes, backgroundColors } from "@/utils/colorUtils";

const drawFunctions = {
  fractal: drawFractalTree,
  circles: drawRecursiveCircles,
  flowfield: drawFlowField,
  particles: drawRandomParticles,
};

export default function ArtCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mode = useArtStore((s) => s.mode);
  const params = useArtStore((s) => s.params);
  const colorSchemeIndex = useArtStore((s) => s.colorSchemeIndex);
  const backgroundColorIndex = useArtStore((s) => s.backgroundColorIndex);

  const colors = colorSchemes[colorSchemeIndex].colors;
  const backgroundColor = backgroundColors[backgroundColorIndex];

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);

    const drawFn = drawFunctions[mode];
    drawFn({
      ctx,
      width,
      height,
      params,
      colors,
      backgroundColor,
    });
  }, [mode, params, colors, backgroundColor]);

  useEffect(() => {
    render();
  }, [render]);

  useEffect(() => {
    const handleResize = () => render();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [render]);

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
