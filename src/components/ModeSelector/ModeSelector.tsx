import { TreeDeciduous, CircleDot, Wind, Sparkles } from 'lucide-react';
import { useArtStore } from '@/store/useArtStore';
import { ArtMode } from '@/types';

const modes: { id: ArtMode; name: string; icon: typeof TreeDeciduous }[] = [
  { id: 'fractal', name: '分形树', icon: TreeDeciduous },
  { id: 'circles', name: '递归圆', icon: CircleDot },
  { id: 'flowfield', name: '流场', icon: Wind },
  { id: 'particles', name: '随机粒子', icon: Sparkles },
];

export default function ModeSelector() {
  const { mode, setMode } = useArtStore();

  return (
    <div className="flex items-center gap-1 p-1.5 rounded-full bg-white/5 backdrop-blur-md border border-white/10">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
              transition-all duration-300 ease-out
              ${isActive
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-stone-900 shadow-lg shadow-amber-500/25'
                : 'text-stone-400 hover:text-white hover:bg-white/10'
              }
            `}
          >
            <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
            <span className="hidden sm:inline">{m.name}</span>
          </button>
        );
      })}
    </div>
  );
}
