import { GeneratorContext } from '@/types';
import { getColorAtRatio, hexToRgba } from '@/utils/colorUtils';

class PerlinNoise {
  private permutation: number[];

  constructor(seed: number = Math.random() * 10000) {
    this.permutation = this.generatePermutation(seed);
  }

  private generatePermutation(seed: number): number[] {
    const p: number[] = [];
    for (let i = 0; i < 256; i++) p[i] = i;

    let n: number;
    let q: number;
    for (let i = 255; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      n = seed % (i + 1);
      q = p[i];
      p[i] = p[n];
      p[n] = q;
    }

    return [...p, ...p];
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(a: number, b: number, t: number): number {
    return a + t * (b - a);
  }

  private grad(hash: number, x: number, y: number): number {
    const h = hash & 3;
    const u = h < 2 ? x : y;
    const v = h < 2 ? y : x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  noise(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    x -= Math.floor(x);
    y -= Math.floor(y);

    const u = this.fade(x);
    const v = this.fade(y);

    const p = this.permutation;
    const A = p[X] + Y;
    const B = p[X + 1] + Y;

    return this.lerp(
      this.lerp(this.grad(p[A], x, y), this.grad(p[B], x - 1, y), u),
      this.lerp(this.grad(p[A + 1], x, y - 1), this.grad(p[B + 1], x - 1, y - 1), u),
      v
    );
  }
}

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  life: number;
  maxLife: number;
  speed: number;
}

export function drawFlowField(context: GeneratorContext) {
  const { ctx, width, height, params, colors, backgroundColor } = context;

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  const noiseScale = params.noiseScale || 0.003;
  const particleCount = Math.floor(params.particleCount || 800);
  const particleLife = Math.floor(params.particleLife || 150);
  const lineWidth = params.lineWidth || 1.5;
  const noiseSpeed = params.noiseSpeed || 1;

  const seed = params.seed || 42;
  const noise = new PerlinNoise(seed);

  const particles: Particle[] = [];

  for (let i = 0; i < particleCount; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    particles.push({
      x,
      y,
      prevX: x,
      prevY: y,
      life: Math.random() * particleLife,
      maxLife: particleLife,
      speed: 1.5 + Math.random() * 2,
    });
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let step = 0; step < particleLife; step++) {
    for (const p of particles) {
      if (p.life <= 0) continue;

      const angle = noise.noise(p.x * noiseScale, p.y * noiseScale) * Math.PI * 2 * noiseSpeed;

      p.prevX = p.x;
      p.prevY = p.y;
      p.x += Math.cos(angle) * p.speed;
      p.y += Math.sin(angle) * p.speed;

      const lifeRatio = 1 - p.life / p.maxLife;
      const alpha = Math.sin(lifeRatio * Math.PI) * 0.6;
      const color = getColorAtRatio(colors, (step + p.life) % 100 / 100);

      ctx.strokeStyle = hexToRgba(color, alpha);
      ctx.lineWidth = lineWidth * (0.5 + lifeRatio * 0.5);
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      p.life--;

      if (p.x < 0 || p.x > width || p.y < 0 || p.y > height || p.life <= 0) {
        p.x = Math.random() * width;
        p.y = Math.random() * height;
        p.prevX = p.x;
        p.prevY = p.y;
        p.life = p.maxLife;
      }
    }
  }
}

export const flowFieldParams = [
  { key: 'noiseScale', label: '噪声尺度', min: 0.001, max: 0.01, step: 0.0005, default: 0.003 },
  { key: 'particleCount', label: '粒子数量', min: 200, max: 2000, step: 50, default: 800 },
  { key: 'particleLife', label: '粒子寿命', min: 50, max: 300, step: 10, default: 150 },
  { key: 'lineWidth', label: '线条粗细', min: 0.5, max: 4, step: 0.25, default: 1.5 },
  { key: 'noiseSpeed', label: '流动速度', min: 0.5, max: 3, step: 0.1, default: 1 },
  { key: 'seed', label: '随机种子', min: 1, max: 1000, step: 1, default: 42 },
];
