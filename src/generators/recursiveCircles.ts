import { GeneratorContext } from '@/types';
import { getColorAtIndex, hexToRgba } from '@/utils/colorUtils';

export function drawRecursiveCircles(context: GeneratorContext) {
  const { ctx, width, height, params, colors, backgroundColor } = context;

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  const depth = Math.floor(params.depth || 5);
  const radiusRatio = params.radiusRatio || 0.5;
  const circleCount = Math.floor(params.circleCount || 6);
  const rotation = (params.rotation || 0) * (Math.PI / 180);
  const strokeWidth = params.strokeWidth || 2;

  const centerX = width / 2;
  const centerY = height / 2;
  const initialRadius = Math.min(width, height) * 0.35;

  drawCircle(ctx, centerX, centerY, initialRadius, depth, radiusRatio, circleCount, rotation, strokeWidth, colors, 0);
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  depth: number,
  radiusRatio: number,
  count: number,
  rotation: number,
  strokeWidth: number,
  colors: string[],
  currentDepth: number
) {
  if (depth === 0 || radius < 2) return;

  const color = getColorAtIndex(colors, currentDepth, 8);

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(strokeWidth * (1 - currentDepth * 0.1), 0.5);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = hexToRgba(color, 0.08);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  const innerRadius = radius * radiusRatio;
  const angleStep = (Math.PI * 2) / count;

  for (let i = 0; i < count; i++) {
    const angle = rotation + angleStep * i + currentDepth * 0.3;
    const newX = x + Math.cos(angle) * (radius - innerRadius);
    const newY = y + Math.sin(angle) * (radius - innerRadius);

    drawCircle(
      ctx,
      newX,
      newY,
      innerRadius,
      depth - 1,
      radiusRatio,
      count,
      rotation,
      strokeWidth,
      colors,
      currentDepth + 1
    );
  }
}

export const circleParams = [
  { key: 'depth', label: '递归深度', min: 2, max: 8, step: 1, default: 5 },
  { key: 'radiusRatio', label: '半径衰减', min: 0.3, max: 0.75, step: 0.01, default: 0.5 },
  { key: 'circleCount', label: '每层数量', min: 3, max: 12, step: 1, default: 6 },
  { key: 'rotation', label: '旋转角度', min: 0, max: 90, step: 1, default: 0 },
  { key: 'strokeWidth', label: '线条粗细', min: 1, max: 8, step: 0.5, default: 2 },
];
