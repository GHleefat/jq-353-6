import { GeneratorContext } from '@/types';
import { getColorAtIndex } from '@/utils/colorUtils';

export function drawFractalTree(context: GeneratorContext) {
  const { ctx, width, height, params, colors, backgroundColor } = context;

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  const angle = (params.angle || 25) * (Math.PI / 180);
  const depth = Math.floor(params.depth || 10);
  const lengthRatio = params.lengthRatio || 0.7;
  const branchWidth = params.branchWidth || 8;
  const branches = Math.floor(params.branches || 2);

  const startX = width / 2;
  const startY = height * 0.9;
  const initialLength = height * 0.25;

  ctx.lineCap = 'round';

  drawBranch(ctx, startX, startY, initialLength, -Math.PI / 2, angle, depth, lengthRatio, branchWidth, branches, colors, 0);
}

function drawBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  angleDelta: number,
  depth: number,
  lengthRatio: number,
  width: number,
  branches: number,
  colors: string[],
  currentDepth: number
) {
  if (depth === 0 || length < 1) return;

  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;

  ctx.strokeStyle = getColorAtIndex(colors, currentDepth, 12);
  ctx.lineWidth = Math.max(width, 0.5);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  const totalBranches = Math.max(2, branches);
  const spread = angleDelta * (totalBranches - 1);
  const startAngle = angle - spread / 2;

  for (let i = 0; i < totalBranches; i++) {
    const branchAngle = startAngle + (spread * i) / (totalBranches - 1 || 1);
    drawBranch(
      ctx,
      endX,
      endY,
      length * lengthRatio,
      branchAngle,
      angleDelta * 0.9,
      depth - 1,
      lengthRatio,
      width * 0.7,
      branches,
      colors,
      currentDepth + 1
    );
  }
}

export const fractalParams = [
  { key: 'angle', label: '分支角度', min: 5, max: 60, step: 1, default: 25 },
  { key: 'depth', label: '递归深度', min: 3, max: 14, step: 1, default: 10 },
  { key: 'lengthRatio', label: '长度衰减', min: 0.5, max: 0.9, step: 0.01, default: 0.7 },
  { key: 'branchWidth', label: '初始粗细', min: 2, max: 20, step: 1, default: 8 },
  { key: 'branches', label: '分支数量', min: 2, max: 5, step: 1, default: 2 },
];
