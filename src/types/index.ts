export type ArtMode = 'fractal' | 'circles' | 'flowfield' | 'particles';

export interface ParamConfig {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface ColorScheme {
  name: string;
  colors: string[];
}

export interface GeneratorContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  params: Record<string, number>;
  colors: string[];
  backgroundColor: string;
}

export interface ModeConfig {
  id: ArtMode;
  name: string;
  params: ParamConfig[];
}
