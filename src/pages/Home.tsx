import { useState } from "react";
import ArtCanvas from "@/components/Canvas/ArtCanvas";
import ModeSelector from "@/components/ModeSelector/ModeSelector";
import ControlPanel from "@/components/ControlPanel/ControlPanel";
import Toolbar from "@/components/Toolbar/Toolbar";
import PreviewModal from "@/components/PreviewModal/PreviewModal";

export default function Home() {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"relief" | "product">(
    "relief",
  );

  const handleOpenPreview = (mode: "relief" | "product") => {
    setPreviewMode(mode);
    setIsPreviewOpen(true);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-white overflow-hidden relative">
      <div className="fixed top-0 left-0 right-0 z-10 flex justify-center pt-6 pointer-events-none">
        <div className="pointer-events-auto">
          <ModeSelector />
        </div>
      </div>

      <div className="fixed top-6 left-6 z-10">
        <h1
          className="text-2xl font-light tracking-widest text-white/90"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          生成艺术
          <span className="text-amber-400 ml-2 text-sm">Generative Art</span>
        </h1>
      </div>

      <div className="w-screen h-screen">
        <ArtCanvas />
      </div>

      <ControlPanel />
      <Toolbar onOpenPreview={handleOpenPreview} />

      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        initialMode={previewMode}
      />

      <div className="fixed bottom-6 left-6 z-10">
        <p className="text-xs text-stone-500 max-w-xs">
          调整右侧参数面板，探索无限可能的生成艺术
        </p>
      </div>
    </div>
  );
}
