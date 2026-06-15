## 1. 架构设计

```mermaid
graph LR
    A["React UI层"] --> B["状态管理 (Zustand)"]
    B --> C["生成引擎 (Canvas API)"]
    C --> D["分形树模块"]
    C --> E["递归圆模块"]
    C --> F["流场模块"]
    C --> G["随机粒子模块"]
    A --> H["配色方案系统"]
    A --> I["导出工具模块"]
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **样式**：TailwindCSS@3
- **状态管理**：Zustand
- **渲染引擎**：原生 Canvas 2D API
- **图标**：lucide-react

## 3. 目录结构

```
src/
├── components/
│   ├── Canvas/          # 画布组件
│   ├── ControlPanel/    # 参数控制面板
│   ├── ModeSelector/    # 模式选择器
│   ├── Toolbar/         # 底部工具栏
│   └── ColorScheme/     # 配色方案选择
├── generators/          # 生成算法模块
│   ├── fractalTree.ts
│   ├── recursiveCircles.ts
│   ├── flowField.ts
│   └── randomParticles.ts
├── store/               # Zustand状态管理
│   └── useArtStore.ts
├── utils/               # 工具函数
│   ├── colorUtils.ts
│   └── exportUtils.ts
├── types/               # 类型定义
│   └── index.ts
├── App.tsx
└── main.tsx
```

## 4. 核心模块说明

### 4.1 生成引擎

每个生成模式为独立函数，接收参数对象和Canvas上下文，返回渲染结果：

- **分形树**：递归绘制树枝，参数包括角度、深度、长度衰减、分支数
- **递归圆**：递归绘制同心圆，参数包括递归深度、半径衰减、数量、旋转
- **流场**：基于Perlin噪声的向量场，粒子沿场运动留下轨迹
- **随机粒子**：粒子系统，带有随机运动、连线、生命周期

### 4.2 状态管理

```typescript
interface ArtState {
  mode: 'fractal' | 'circles' | 'flowfield' | 'particles';
  params: Record<string, number>;
  colorScheme: string;
  backgroundColor: string;
  setMode: (mode: string) => void;
  setParam: (key: string, value: number) => void;
  randomize: () => void;
  export: (resolution: string) => void;
}
```

### 4.3 配色方案系统

预设 8 种配色方案，每种方案包含 5-7 种颜色，支持渐变映射。

## 5. 导出功能

- 使用 Canvas `toDataURL` 或 `toBlob` 导出
- 支持三种分辨率：1x (当前尺寸)、2x (2倍)、4K (3840×2160)
- 导出时创建离屏Canvas进行高清渲染
