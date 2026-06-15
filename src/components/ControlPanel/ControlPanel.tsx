import { useArtStore } from '@/store/useArtStore';
import ColorSchemeSelector from '@/components/ColorScheme/ColorSchemeSelector';
import { X, SlidersHorizontal } from 'lucide-react';

export default function ControlPanel() {
  const { isPanelOpen, togglePanel, getCurrentParams, params, setParam } = useArtStore();
  const currentParams = getCurrentParams();

  return (
    <>
      <button
        onClick={togglePanel}
        className={`
          fixed top-1/2 -translate-y-1/2 z-40 p-3 rounded-l-xl
          bg-white/5 backdrop-blur-md border border-r-0 border-white/10
          text-stone-400 hover:text-white hover:bg-white/10
          transition-all duration-300
          ${isPanelOpen ? 'right-80' : 'right-0'}
        `}
      >
        {isPanelOpen ? <X size={20} /> : <SlidersHorizontal size={20} />}
      </button>

      <div
        className={`
          fixed top-0 right-0 h-full w-80 z-30
          bg-stone-950/90 backdrop-blur-xl
          border-l border-white/10
          transform transition-transform duration-300 ease-out
          ${isPanelOpen ? 'translate-x-0' : 'translate-x-full'}
          overflow-y-auto
        `}
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              参数调节
            </h2>
          </div>

          <div className="space-y-5">
            <h3 className="text-sm font-medium text-stone-300 border-b border-white/10 pb-2">
              生成参数
            </h3>
            {currentParams.map((param) => (
              <div key={param.key} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm text-stone-400">{param.label}</label>
                  <span className="text-sm font-mono text-amber-400">
                    {param.step >= 1
                      ? Math.round(params[param.key] ?? param.default)
                      : (params[param.key] ?? param.default).toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  value={params[param.key] ?? param.default}
                  onChange={(e) => setParam(param.key, parseFloat(e.target.value))}
                  className="
                    w-full h-2 rounded-full appearance-none cursor-pointer
                    bg-stone-800
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-4
                    [&::-webkit-slider-thumb]:h-4
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-gradient-to-br
                    [&::-webkit-slider-thumb]:from-amber-300
                    [&::-webkit-slider-thumb]:to-amber-500
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-webkit-slider-thumb]:shadow-lg
                    [&::-webkit-slider-thumb]:shadow-amber-500/30
                    [&::-webkit-slider-thumb]:transition-transform
                    [&::-webkit-slider-thumb]:hover:scale-110
                  "
                />
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-6">
            <ColorSchemeSelector />
          </div>
        </div>
      </div>
    </>
  );
}
