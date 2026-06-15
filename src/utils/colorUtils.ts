import { ColorScheme } from '@/types';

export const colorSchemes: ColorScheme[] = [
  {
    name: '日落',
    colors: ['#ff6b6b', '#feca57', '#ff9ff3', '#ff6b6b', '#ee5a5a'],
  },
  {
    name: '海洋',
    colors: ['#00cec9', '#0984e3', '#6c5ce7', '#a29bfe', '#74b9ff'],
  },
  {
    name: '森林',
    colors: ['#00b894', '#55efc4', '#81ecec', '#00cec9', '#6c5ce7'],
  },
  {
    name: '火焰',
    colors: ['#d63031', '#e17055', '#fdcb6e', '#f39c12', '#e74c3c'],
  },
  {
    name: '极光',
    colors: ['#a29bfe', '#fd79a8', '#74b9ff', '#55efc4', '#ffeaa7'],
  },
  {
    name: '霓虹',
    colors: ['#ff00ff', '#00ffff', '#ff0080', '#80ff00', '#ffff00'],
  },
  {
    name: '粉彩',
    colors: ['#fab1a0', '#ffeaa7', '#dfe6e9', '#a29bfe', '#fd79a8'],
  },
  {
    name: '黑金',
    colors: ['#e8c468', '#d4af37', '#c9a227', '#f1d57c', '#b8941f'],
  },
];

export const backgroundColors = [
  '#0f0f0f',
  '#1a1a2e',
  '#16213e',
  '#0d1b2a',
  '#1b1b1b',
  '#2d3436',
  '#ffffff',
  '#f8f9fa',
];

export function getColorAtIndex(colors: string[], index: number, total: number): string {
  const ratio = index / Math.max(total - 1, 1);
  return getColorAtRatio(colors, ratio);
}

export function getColorAtRatio(colors: string[], ratio: number): string {
  ratio = Math.max(0, Math.min(1, ratio));
  const scaled = ratio * (colors.length - 1);
  const index = Math.floor(scaled);
  const t = scaled - index;

  const color1 = colors[index];
  const color2 = colors[Math.min(index + 1, colors.length - 1)];

  return lerpColor(color1, color2, t);
}

function lerpColor(color1: string, color2: string, t: number): string {
  const r1 = parseInt(color1.slice(1, 3), 16);
  const g1 = parseInt(color1.slice(3, 5), 16);
  const b1 = parseInt(color1.slice(5, 7), 16);

  const r2 = parseInt(color2.slice(1, 3), 16);
  const g2 = parseInt(color2.slice(3, 5), 16);
  const b2 = parseInt(color2.slice(5, 7), 16);

  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
