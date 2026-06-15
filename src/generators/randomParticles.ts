import { GeneratorContext } from '@/types';
import { getColorAtRatio, hexToRgba } from '@/utils/colorUtils';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colorIndex: number;
  life: number;
  maxLife: number;
}

export function drawRandomParticles(context: GeneratorContext) {
  const { ctx, width, height, params, colors, backgroundColor } = context;

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  const particleCount = Math.floor(params.particleCount || 150);
  const maxRadius = params.maxRadius || 30;
  const connectionDistance = params.connectionDistance || 120;
  const speed = params.speed || 1.5;
  const showConnections = params.showConnections !== undefined ? params.showConnections > 0.5 : true;

  const particles: Particle[] = [];

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed * (0.5 + Math.random() * 0.5),
      vy: Math.sin(angle) * speed * (0.5 + Math.random() * 0.5),
      size: 2 + Math.random() * maxRadius,
      colorIndex: Math.random(),
      life: 0,
      maxLife: 200 + Math.random() * 200,
    });
  }

  for (let frame = 0; frame < 80; frame++) {
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life++;

      if (p.x < -50) p.x = width + 50;
      if (p.x > width + 50) p.x = -50;
      if (p.y < -50) p.y = height + 50;
      if (p.y > height + 50) p.y = -50;
    }

    if (showConnections) {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.15;
            const color = getColorAtRatio(colors, (particles[i].colorIndex + particles[j].colorIndex) / 2);
            ctx.strokeStyle = hexToRgba(color, alpha);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const color = getColorAtRatio(colors, p.colorIndex);

    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
    gradient.addColorStop(0, hexToRgba(color, 0.8));
    gradient.addColorStop(0.4, hexToRgba(color, 0.4));
    gradient.addColorStop(1, hexToRgba(color, 0));

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hexToRgba(color, 0.9);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const particleParams = [
  { key: 'particleCount', label: '粒子数量', min: 30, max: 300, step: 10, default: 150 },
  { key: 'maxRadius', label: '最大半径', min: 10, max: 80, step: 2, default: 30 },
  { key: 'connectionDistance', label: '连线距离', min: 50, max: 250, step: 10, default: 120 },
  { key: 'speed', label: '运动速度', min: 0.5, max: 4, step: 0.25, default: 1.5 },
  { key: 'showConnections', label: '显示连线', min: 0, max: 1, step: 1, default: 1 },
];
