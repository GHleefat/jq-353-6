import { ArtMode } from '@/types';
import { drawFractalTree } from '@/generators/fractalTree';
import { drawRecursiveCircles } from '@/generators/recursiveCircles';
import { drawFlowField } from '@/generators/flowField';
import { drawRandomParticles } from '@/generators/randomParticles';

export interface ExportResolution {
  name: string;
  width: number;
  height: number;
}

export const exportResolutions: ExportResolution[] = [
  { name: '当前尺寸 (1x)', width: 0, height: 0 },
  { name: '高清 (2x)', width: 0, height: 0 },
  { name: '4K (3840×2160)', width: 3840, height: 2160 },
  { name: '2K (2560×1440)', width: 2560, height: 1440 },
  { name: '全高清 (1920×1080)', width: 1920, height: 1080 },
  { name: '方形 2048×2048', width: 2048, height: 2048 },
];

const drawFunctions: Record<ArtMode, (ctx: GeneratorContext) => void> = {
  fractal: drawFractalTree,
  circles: drawRecursiveCircles,
  flowfield: drawFlowField,
  particles: drawRandomParticles,
};

interface GeneratorContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  params: Record<string, number>;
  colors: string[];
  backgroundColor: string;
}

export function exportImage(
  mode: ArtMode,
  params: Record<string, number>,
  colors: string[],
  backgroundColor: string,
  canvasWidth: number,
  canvasHeight: number,
  resolutionIndex: number,
  filename: string = 'generative-art'
) {
  const resolution = exportResolutions[resolutionIndex];
  let width: number;
  let height: number;

  if (resolution.width === 0 && resolution.height === 0) {
    if (resolutionIndex === 0) {
      width = canvasWidth;
      height = canvasHeight;
    } else {
      width = canvasWidth * 2;
      height = canvasHeight * 2;
    }
  } else {
    width = resolution.width;
    height = resolution.height;
  }

  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = width;
  offscreenCanvas.height = height;
  const ctx = offscreenCanvas.getContext('2d');

  if (!ctx) return;

  const drawFn = drawFunctions[mode];
  drawFn({
    ctx,
    width,
    height,
    params,
    colors,
    backgroundColor,
  });

  offscreenCanvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${filename}-${width}x${height}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}
