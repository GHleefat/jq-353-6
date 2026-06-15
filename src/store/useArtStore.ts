import { create } from 'zustand';
import { ArtMode, ParamConfig } from '@/types';
import { fractalParams } from '@/generators/fractalTree';
import { circleParams } from '@/generators/recursiveCircles';
import { flowFieldParams } from '@/generators/flowField';
import { particleParams } from '@/generators/randomParticles';
import { colorSchemes, backgroundColors } from '@/utils/colorUtils';

const getDefaultParams = (params: ParamConfig[]): Record<string, number> => {
  const result: Record<string, number> = {};
  params.forEach((p) => {
    result[p.key] = p.default;
  });
  return result;
};

const modeParams: Record<ArtMode, ParamConfig[]> = {
  fractal: fractalParams,
  circles: circleParams,
  flowfield: flowFieldParams,
  particles: particleParams,
};

interface ArtState {
  mode: ArtMode;
  params: Record<string, number>;
  colorSchemeIndex: number;
  backgroundColorIndex: number;
  isPanelOpen: boolean;
  setMode: (mode: ArtMode) => void;
  setParam: (key: string, value: number) => void;
  setColorScheme: (index: number) => void;
  setBackgroundColor: (index: number) => void;
  togglePanel: () => void;
  randomize: () => void;
  getCurrentParams: () => ParamConfig[];
  getCurrentColors: () => string[];
  getCurrentBackground: () => string;
}

export const useArtStore = create<ArtState>((set, get) => ({
  mode: 'fractal',
  params: getDefaultParams(fractalParams),
  colorSchemeIndex: 7,
  backgroundColorIndex: 0,
  isPanelOpen: true,

  setMode: (mode: ArtMode) => {
    const params = getDefaultParams(modeParams[mode]);
    set({ mode, params });
  },

  setParam: (key: string, value: number) => {
    set((state) => ({
      params: { ...state.params, [key]: value },
    }));
  },

  setColorScheme: (index: number) => set({ colorSchemeIndex: index }),

  setBackgroundColor: (index: number) => set({ backgroundColorIndex: index }),

  togglePanel: () => set((state) => ({ isPanelOpen: !state.isPanelOpen })),

  randomize: () => {
    const { mode } = get();
    const paramsConfig = modeParams[mode];
    const newParams: Record<string, number> = {};

    paramsConfig.forEach((p) => {
      if (p.key === 'seed') {
        newParams[p.key] = Math.floor(Math.random() * 1000) + 1;
      } else {
        const range = p.max - p.min;
        newParams[p.key] = p.min + Math.random() * range;
        newParams[p.key] = Math.round(newParams[p.key] / p.step) * p.step;
        newParams[p.key] = Math.max(p.min, Math.min(p.max, newParams[p.key]));
      }
    });

    const randomScheme = Math.floor(Math.random() * colorSchemes.length);

    set({ params: newParams, colorSchemeIndex: randomScheme });
  },

  getCurrentParams: () => modeParams[get().mode],

  getCurrentColors: () => colorSchemes[get().colorSchemeIndex].colors,

  getCurrentBackground: () => backgroundColors[get().backgroundColorIndex],
}));
