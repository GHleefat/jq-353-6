import { useArtStore } from '@/store/useArtStore';
import { colorSchemes, backgroundColors } from '@/utils/colorUtils';
import { Check } from 'lucide-react';

export default function ColorSchemeSelector() {
  const { colorSchemeIndex, backgroundColorIndex, setColorScheme, setBackgroundColor } = useArtStore();

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-medium text-stone-300 mb-3">配色方案</h3>
        <div className="grid grid-cols-4 gap-2">
          {colorSchemes.map((scheme, index) => (
            <button
              key={scheme.name}
              onClick={() => setColorScheme(index)}
              className={`
                relative h-10 rounded-lg overflow-hidden transition-all duration-200
                ${colorSchemeIndex === index
                  ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-stone-900 scale-105'
                  : 'hover:scale-105 opacity-70 hover:opacity-100'
                }
              `}
              title={scheme.name}
            >
              <div className="flex h-full w-full">
                {scheme.colors.map((color, i) => (
                  <div
                    key={i}
                    className="flex-1"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              {colorSchemeIndex === index && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Check size={16} className="text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-stone-300 mb-3">背景颜色</h3>
        <div className="grid grid-cols-4 gap-2">
          {backgroundColors.map((color, index) => (
            <button
              key={color}
              onClick={() => setBackgroundColor(index)}
              className={`
                relative h-10 rounded-lg border transition-all duration-200
                ${backgroundColorIndex === index
                  ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-stone-900 scale-105'
                  : 'border-white/10 hover:scale-105'
                }
              `}
              style={{ backgroundColor: color }}
              title={color}
            >
              {backgroundColorIndex === index && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Check size={16} className={color === '#ffffff' || color === '#f8f9fa' ? 'text-stone-900' : 'text-white'} />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
