import { useState, useEffect, useRef } from 'react';
import { X, Download, RotateCcw, Layers, Box } from 'lucide-react';
import ProductPreview from '@/components/ProductPreview/ProductPreview';
import ReliefPreview from '@/components/ReliefPreview/ReliefPreview';
import { ArtMode } from '@/types';
import { productTypes, STLExportOptions, exportSTL, exportDepthMapPNG, DepthMapOptions } from '@/utils/threeDUtils';
import { colorSchemes, backgroundColors } from '@/utils/colorUtils';
import { useArtStore } from '@/store/useArtStore';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: 'product' | 'relief';
}

export default function PreviewModal({ isOpen, onClose, initialMode }: PreviewModalProps) {
  const mode = useArtStore((s) => s.mode);
  const params = useArtStore((s) => s.params);
  const colorSchemeIndex = useArtStore((s) => s.colorSchemeIndex);
  const backgroundColorIndex = useArtStore((s) => s.backgroundColorIndex);
  const colors = colorSchemes[colorSchemeIndex].colors;
  const backgroundColor = backgroundColors[backgroundColorIndex];

  const [previewMode, setPreviewMode] = useState<'product' | 'relief'>(initialMode);
  const [selectedProduct, setSelectedProduct] = useState<'mug' | 'tshirt' | 'phonecase'>('mug');

  const [stlOptions, setStlOptions] = useState<STLExportOptions>({
    width: 200,
    height: 150,
    baseThickness: 2,
    maxHeight: 8,
    invert: false,
    smoothness: 0.5,
  });

  const [depthOptions, setDepthOptions] = useState<DepthMapOptions>({
    width: 1024,
    height: 768,
    invert: false,
    depthScale: 1,
  });

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setPreviewMode(initialMode);
  }, [initialMode]);

  if (!isOpen) return null;

  const handleExportSTL = () => {
    exportSTL(mode, params, colors, backgroundColor, stlOptions);
  };

  const handleExportDepthMap = () => {
    exportDepthMapPNG(mode, params, colors, backgroundColor, depthOptions);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        ref={modalRef}
        className="relative w-[90vw] h-[85vh] max-w-7xl
                   bg-stone-900 rounded-2xl border border-white/10
                   shadow-2xl overflow-hidden
                   flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-light tracking-wide" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {previewMode === 'relief' ? '3D浮雕预览' : '周边产品预览'}
            </h2>

            <div className="flex bg-white/5 rounded-full p-1">
              <button
                onClick={() => setPreviewMode('relief')}
                className={`
                  flex items-center gap-2 px-4 py-1.5 rounded-full text-sm
                  transition-all duration-200
                  ${previewMode === 'relief'
                    ? 'bg-amber-500 text-stone-900'
                    : 'text-stone-400 hover:text-white'}
                `}
              >
                <Box size={16} />
                浮雕
              </button>
              <button
                onClick={() => setPreviewMode('product')}
                className={`
                  flex items-center gap-2 px-4 py-1.5 rounded-full text-sm
                  transition-all duration-200
                  ${previewMode === 'product'
                    ? 'bg-amber-500 text-stone-900'
                    : 'text-stone-400 hover:text-white'}
                `}
              >
                <Layers size={16} />
                周边
              </button>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors text-stone-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 relative">
            {previewMode === 'relief' ? (
              <ReliefPreview
                mode={mode}
                params={params}
                colors={colors}
                backgroundColor={backgroundColor}
                options={stlOptions}
              />
            ) : (
              <ProductPreview
                productType={selectedProduct}
                mode={mode}
                params={params}
                colors={colors}
                backgroundColor={backgroundColor}
              />
            )}

            <div className="absolute bottom-4 left-4 px-3 py-1.5 bg-black/50 rounded-full text-xs text-stone-300 backdrop-blur-sm">
              拖动旋转 · 滚轮缩放
            </div>
          </div>

          <div className="w-80 border-l border-white/10 bg-stone-950/50 overflow-y-auto">
            {previewMode === 'relief' ? (
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-stone-300 mb-4">浮雕参数</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        宽度 (mm)
                      </label>
                      <input
                        type="range"
                        min="50"
                        max="300"
                        value={stlOptions.width}
                        onChange={(e) => setStlOptions({ ...stlOptions, width: Number(e.target.value) })}
                        className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">{stlOptions.width}mm</span>
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        高度 (mm)
                      </label>
                      <input
                        type="range"
                        min="50"
                        max="300"
                        value={stlOptions.height}
                        onChange={(e) => setStlOptions({ ...stlOptions, height: Number(e.target.value) })}
                        className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">{stlOptions.height}mm</span>
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        底板厚度 (mm)
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="0.5"
                        value={stlOptions.baseThickness}
                        onChange={(e) => setStlOptions({ ...stlOptions, baseThickness: Number(e.target.value) })}
                        className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">{stlOptions.baseThickness}mm</span>
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        最大浮雕高度 (mm)
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="20"
                        step="0.5"
                        value={stlOptions.maxHeight}
                        onChange={(e) => setStlOptions({ ...stlOptions, maxHeight: Number(e.target.value) })}
                        className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">{stlOptions.maxHeight}mm</span>
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        平滑度
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={stlOptions.smoothness}
                        onChange={(e) => setStlOptions({ ...stlOptions, smoothness: Number(e.target.value) })}
                        className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">{stlOptions.smoothness.toFixed(1)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <label className="text-xs text-stone-500">
                        反向深度
                      </label>
                      <button
                        onClick={() => setStlOptions({ ...stlOptions, invert: !stlOptions.invert })}
                        className={`
                          w-12 h-6 rounded-full transition-colors
                          ${stlOptions.invert ? 'bg-amber-500' : 'bg-stone-700'}
                          relative
                        `}
                      >
                        <div
                          className={`
                            absolute top-1 w-4 h-4 rounded-full bg-white transition-transform
                            ${stlOptions.invert ? 'translate-x-7' : 'translate-x-1'}
                          `}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleExportSTL}
                    className="
                      w-full flex items-center justify-center gap-2 px-4 py-3
                      bg-gradient-to-r from-amber-400 to-amber-500
                      text-stone-900 font-medium rounded-xl
                      hover:from-amber-300 hover:to-amber-400
                      transition-all duration-200
                      shadow-lg shadow-amber-500/25
                    "
                  >
                    <Download size={18} />
                    导出 STL 模型
                  </button>

                  <button
                    onClick={handleExportDepthMap}
                    className="
                      w-full flex items-center justify-center gap-2 px-4 py-3
                      bg-white/5 border border-white/10
                      text-stone-300 font-medium rounded-xl
                      hover:bg-white/10 hover:text-white
                      transition-all duration-200
                    "
                  >
                    <Download size={18} />
                    导出深度图 PNG
                  </button>
                </div>

                <div className="p-4 bg-stone-800/50 rounded-xl text-xs text-stone-400 leading-relaxed">
                  <p className="mb-2 font-medium text-stone-300">💡 3D打印提示</p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>STL文件可直接导入切片软件</li>
                    <li>建议使用光固化打印机获得更好细节</li>
                    <li>层高建议 0.1mm 或更小</li>
                    <li>支持添加支撑结构</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-stone-300 mb-4">选择产品</h3>

                  <div className="grid grid-cols-3 gap-2">
                    {productTypes.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => setSelectedProduct(product.id as 'mug' | 'tshirt' | 'phonecase')}
                        className={`
                          flex flex-col items-center gap-2 p-4 rounded-xl
                          transition-all duration-200
                          ${selectedProduct === product.id
                            ? 'bg-amber-500/20 border-2 border-amber-500'
                            : 'bg-white/5 border-2 border-transparent hover:bg-white/10'}
                        `}
                      >
                        <span className="text-2xl">{product.icon}</span>
                        <span className={`text-xs ${selectedProduct === product.id ? 'text-amber-400' : 'text-stone-400'}`}>
                          {product.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-stone-300 mb-4">图案设置</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        深度图分辨率
                      </label>
                      <select
                        value={`${depthOptions.width}x${depthOptions.height}`}
                        onChange={(e) => {
                          const [w, h] = e.target.value.split('x').map(Number);
                          setDepthOptions({ ...depthOptions, width: w, height: h });
                        }}
                        className="
                          w-full px-3 py-2 rounded-lg
                          bg-stone-800 border border-stone-700
                          text-stone-300 text-sm
                          focus:outline-none focus:border-amber-500
                        "
                      >
                        <option value="512x512">512 × 512</option>
                        <option value="1024x768">1024 × 768</option>
                        <option value="1024x1024">1024 × 1024</option>
                        <option value="2048x1536">2048 × 1536</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 mb-2">
                        深度对比度
                      </label>
                      <input
                        type="range"
                        min="0.5"
                        max="2"
                        step="0.1"
                        value={depthOptions.depthScale}
                        onChange={(e) => setDepthOptions({ ...depthOptions, depthScale: Number(e.target.value) })}
                        className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">{depthOptions.depthScale.toFixed(1)}x</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <label className="text-xs text-stone-500">
                        反向图案
                      </label>
                      <button
                        onClick={() => setDepthOptions({ ...depthOptions, invert: !depthOptions.invert })}
                        className={`
                          w-12 h-6 rounded-full transition-colors
                          ${depthOptions.invert ? 'bg-amber-500' : 'bg-stone-700'}
                          relative
                        `}
                      >
                        <div
                          className={`
                            absolute top-1 w-4 h-4 rounded-full bg-white transition-transform
                            ${depthOptions.invert ? 'translate-x-7' : 'translate-x-1'}
                          `}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleExportDepthMap}
                    className="
                      w-full flex items-center justify-center gap-2 px-4 py-3
                      bg-gradient-to-r from-amber-400 to-amber-500
                      text-stone-900 font-medium rounded-xl
                      hover:from-amber-300 hover:to-amber-400
                      transition-all duration-200
                      shadow-lg shadow-amber-500/25
                    "
                  >
                    <Download size={18} />
                    导出高清图案
                  </button>

                  <button
                    onClick={() => {
                      setStlOptions({
                        ...stlOptions,
                        width: 200,
                        height: 150,
                        baseThickness: 2,
                        maxHeight: 8,
                        invert: false,
                        smoothness: 0.5,
                      });
                      setDepthOptions({
                        ...depthOptions,
                        width: 1024,
                        height: 768,
                        invert: false,
                        depthScale: 1,
                      });
                    }}
                    className="
                      w-full flex items-center justify-center gap-2 px-4 py-3
                      bg-white/5 border border-white/10
                      text-stone-300 font-medium rounded-xl
                      hover:bg-white/10 hover:text-white
                      transition-all duration-200
                    "
                  >
                    <RotateCcw size={18} />
                    重置参数
                  </button>
                </div>

                <div className="p-4 bg-stone-800/50 rounded-xl text-xs text-stone-400 leading-relaxed">
                  <p className="mb-2 font-medium text-stone-300">🎨 定制提示</p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>导出高清图后可用于定制印刷</li>
                    <li>建议使用CMYK色彩模式用于印刷</li>
                    <li>T恤建议使用300DPI以上分辨率</li>
                    <li>手机壳图案建议添加出血位</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
