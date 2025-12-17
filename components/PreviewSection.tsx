import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Download, ZoomIn, Eye, MoveHorizontal, Image as ImageIcon, Sparkles, ScanFace, Printer, Layers, Columns } from 'lucide-react';

interface PreviewSectionProps {
  originalImage: string | null;
  stencilImage: string | null;
  isGenerated: boolean;
  isProcessing?: boolean;
  styleName: string;
  onDownload: () => void;
}

const PreviewSection: React.FC<PreviewSectionProps> = ({
  originalImage,
  stencilImage,
  isGenerated,
  isProcessing = false,
  styleName,
  onDownload,
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // View Mode State: 'slider' (formerly split), 'side-by-side', or 'overlay'
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side' | 'overlay'>('slider');
  
  const [overlayOpacity, setOverlayOpacity] = useState(85);
  const [overlayHue, setOverlayHue] = useState(290); // Neon Purple default

  // Auto-scroll to the image when processing starts
  useEffect(() => {
    if (isProcessing && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isProcessing]);

  const handlePrint = () => {
    if (!stencilImage) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Stencil</title>
            <style>
              body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
              img { max-width: 100%; height: auto; object-fit: contain; }
              @media print {
                body { -webkit-print-color-adjust: exact; }
              }
            </style>
          </head>
          <body>
            <img src="${stencilImage}" onload="window.print();window.close()" />
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const startResizing = useCallback(() => setIsResizing(true), []);
  
  const stopInteraction = useCallback(() => {
      setIsResizing(false);
  }, []);

  const resize = useCallback((clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPosition(percent);
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing) {
      e.preventDefault(); // Prevent text selection
      resize(e.clientX);
    }
  }, [isResizing, resize]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (isResizing) {
      resize(e.touches[0].clientX);
    }
  }, [isResizing, resize]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', stopInteraction);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', stopInteraction);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopInteraction);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', stopInteraction);
    };
  }, [isResizing, handleMouseMove, handleTouchMove, stopInteraction]);

  // Logic to show controls: check if generated and both images exist
  const showControls = isGenerated && Boolean(stencilImage) && Boolean(originalImage);
  
  const activeImage = showControls ? stencilImage : (originalImage || null);

  return (
    <div className="flex flex-col gap-4 w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* 1. PREVIEW CARD */}
      <div className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-sm select-none relative">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur-sm z-20 relative">
          <h3 className="font-bold text-white text-sm tracking-wide flex items-center gap-2">
            Preview
            {showControls && viewMode === 'slider' && <span className="text-zinc-500 text-xs font-normal bg-zinc-800 px-2 py-0.5 rounded-full">Comparison Slider</span>}
            {showControls && viewMode === 'side-by-side' && <span className="text-zinc-500 text-xs font-normal bg-zinc-800 px-2 py-0.5 rounded-full">Side by Side</span>}
            {viewMode === 'overlay' && <span className="text-purple-400 text-xs font-normal bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">Overlay View</span>}
          </h3>
          
          <div className="flex items-center gap-2">
             {/* View Mode Toggle */}
             {showControls && !isProcessing && (
                <div className="flex items-center bg-zinc-800/80 p-1 rounded-lg border border-zinc-700/50">
                  <button 
                    onClick={() => setViewMode('slider')}
                    className={`
                      flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all
                      ${viewMode === 'slider' 
                          ? 'bg-zinc-600 text-white shadow-sm' 
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-700/50'
                      }
                    `}
                    title="Comparison Slider"
                  >
                    <MoveHorizontal className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Compare</span>
                  </button>

                  <button 
                    onClick={() => setViewMode('side-by-side')}
                    className={`
                      flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all
                      ${viewMode === 'side-by-side' 
                          ? 'bg-zinc-600 text-white shadow-sm' 
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-700/50'
                      }
                    `}
                    title="Side by Side"
                  >
                    <Columns className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Side by Side</span>
                  </button>
                  
                  <button 
                    onClick={() => setViewMode('overlay')}
                    className={`
                      flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all
                      ${viewMode === 'overlay' 
                          ? 'bg-purple-600 text-white shadow-sm' 
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-700/50'
                      }
                    `}
                    title="Overlay View"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Overlay</span>
                  </button>
                </div>
             )}

             {activeImage && !isProcessing && viewMode === 'slider' && (
                <button className="text-zinc-500 hover:text-white transition-colors p-1.5 hover:bg-zinc-800 rounded-lg">
                  <ZoomIn className="w-4 h-4" />
                </button>
             )}
          </div>
        </div>

        {/* Image Area */}
        <div className="relative w-full bg-zinc-900/50 flex items-center justify-center p-4 overflow-hidden" style={{ minHeight: '400px' }}>
          
          {/* Processing Overlay */}
          {isProcessing && (
            <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 animate-in fade-in duration-300">
               <div className="relative mb-6">
                 <div className="w-20 h-20 border-4 border-zinc-800 rounded-full"></div>
                 <div className="absolute inset-0 w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                 <ScanFace className="absolute inset-0 m-auto w-8 h-8 text-blue-400 animate-pulse" />
               </div>
               <h3 className="text-2xl font-bold text-white mb-2 animate-pulse tracking-tight">Creating Stencil</h3>
            </div>
          )}

          {activeImage || isProcessing ? (
             // CONTAINER
             <>
             {viewMode === 'side-by-side' && showControls ? (
                // 1. SIDE BY SIDE VIEW
                <div className="flex flex-col sm:flex-row gap-4 w-full h-full items-center justify-center animate-in fade-in duration-300">
                    <div className="relative flex-1 w-full max-w-[500px] aspect-[3/4] sm:aspect-auto flex items-center justify-center bg-[linear-gradient(45deg,#1f1f22_25%,transparent_25%,transparent_75%,#1f1f22_75%,#1f1f22)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] rounded-lg border border-zinc-800 overflow-hidden">
                        <img 
                            src={originalImage!} 
                            alt="Original" 
                            className="max-h-[60vh] w-full h-full object-contain"
                        />
                        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-white border border-white/10 flex items-center gap-1.5 shadow-lg">
                           <ImageIcon className="w-3 h-3 text-zinc-400" />
                           Original
                        </div>
                    </div>
                    
                    <div className="relative flex-1 w-full max-w-[500px] aspect-[3/4] sm:aspect-auto flex items-center justify-center bg-[linear-gradient(45deg,#1f1f22_25%,transparent_25%,transparent_75%,#1f1f22_75%,#1f1f22)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] rounded-lg border border-zinc-700 shadow-2xl overflow-hidden">
                        <img 
                            src={stencilImage!} 
                            alt="Stencil" 
                            className="max-h-[60vh] w-full h-full object-contain bg-white" 
                        />
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-black border border-black/10 flex items-center gap-1.5 shadow-lg">
                           <Sparkles className="w-3 h-3 text-blue-500" />
                           Stencil
                        </div>
                    </div>
                </div>
             ) : (
                // 2. SLIDER OR OVERLAY VIEW (Uses Ghost Image Strategy)
                <div className="relative inline-block max-w-full shadow-2xl rounded-lg overflow-hidden bg-[linear-gradient(45deg,#1f1f22_25%,transparent_25%,transparent_75%,#1f1f22_75%,#1f1f22)] bg-[length:20px_20px] bg-[position:0_0,10px_10px]">
                    
                    {/* GHOST IMAGE for Sizing */}
                    <img 
                      src={showControls ? (originalImage || activeImage!) : activeImage!} 
                      alt="" 
                      className="opacity-0 pointer-events-none block max-h-[65vh] w-auto max-w-full"
                      style={{ minHeight: '300px' }} 
                    />

                    {/* ACTUAL CONTENT LAYERS */}
                    <div 
                       ref={containerRef}
                       className="absolute inset-0 w-full h-full"
                    >
                      {showControls ? (
                        <>
                          {/* BOTTOM LAYER: Original Image */}
                          <div className="absolute inset-0 z-0">
                             <img 
                                src={originalImage!} 
                                alt="Original" 
                                className="w-full h-full object-fill" 
                                draggable={false}
                             />
                             <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white border border-white/10 flex items-center gap-2 z-20">
                                <ImageIcon className="w-3 h-3 text-zinc-400" />
                                Original
                             </div>
                          </div>

                          {/* TOP LAYER: Stencil Image */}
                          <div 
                            className={`
                              absolute inset-0 z-10 overflow-hidden 
                              ${viewMode === 'slider' ? 'bg-white' : 'mix-blend-screen'}
                            `}
                            style={{ 
                              // In slider mode, clip based on slider. In overlay mode, show full image.
                              clipPath: viewMode === 'slider' ? `inset(0 0 0 ${sliderPosition}%)` : undefined 
                            }}
                          >
                             <img 
                                src={stencilImage!} 
                                alt="Stencil" 
                                className="w-full h-full object-fill"
                                style={viewMode === 'overlay' ? { 
                                    opacity: overlayOpacity / 100,
                                    filter: `invert(1) sepia(1) saturate(1000%) hue-rotate(${overlayHue}deg) brightness(1.5) contrast(1.5)`
                                } : {}}
                                draggable={false}
                             />
                             
                             <div className={`
                                absolute top-4 right-4 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-2
                                ${viewMode === 'overlay' 
                                    ? 'bg-white text-black border-white/50 shadow-lg' 
                                    : 'bg-black/70 text-white border-white/10'
                                }
                             `}>
                                 <Sparkles className={`w-3 h-3 ${viewMode === 'overlay' ? 'text-purple-600' : 'text-blue-400'}`} />
                                 {viewMode === 'overlay' ? 'Overlay' : 'Stencil'}
                             </div>
                          </div>

                          {/* SLIDER HANDLE */}
                          {viewMode === 'slider' && (
                            <div 
                                className="absolute inset-y-0 w-1 bg-white z-30 cursor-ew-resize hover:shadow-[0_0_15px_rgba(255,255,255,0.5)] transition-shadow"
                                style={{ left: `${sliderPosition}%` }}
                                onMouseDown={startResizing}
                                onTouchStart={startResizing}
                            >
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-xl text-black border-2 border-zinc-100 hover:scale-110 transition-transform">
                                    <MoveHorizontal size={16} className="text-zinc-800" />
                                </div>
                            </div>
                          )}

                          {/* OVERLAY CONTROLS */}
                          {viewMode === 'overlay' && (
                              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-3/4 max-w-xs z-30 animate-in fade-in slide-in-from-bottom-2">
                                  <div className="bg-zinc-900/90 backdrop-blur-xl border border-zinc-700 rounded-full px-4 py-3 shadow-2xl flex items-center gap-3">
                                      <span className="text-[10px] font-bold text-zinc-400 w-8 text-right shrink-0">{overlayOpacity}%</span>
                                      <input 
                                          type="range" 
                                          min="0" 
                                          max="100" 
                                          value={overlayOpacity} 
                                          onChange={(e) => setOverlayOpacity(parseInt(e.target.value))}
                                          className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-purple-500"
                                      />
                                      <button
                                          onClick={() => setOverlayHue(h => (h + 60) % 360)}
                                          className="w-5 h-5 rounded-full border border-white/20 shadow-sm shrink-0 hover:scale-110 transition-transform"
                                          style={{ backgroundColor: `hsl(${overlayHue}, 100%, 50%)` }}
                                          title="Cycle Color"
                                      />
                                  </div>
                              </div>
                          )}
                        </>
                      ) : (
                        // SIMPLE VIEW (Single Image)
                        <>
                          <img 
                            src={activeImage!} 
                            alt="Preview" 
                            className="w-full h-full object-contain relative z-10"
                          />
                          {!isProcessing && (
                            <div className="absolute top-4 right-4 z-20 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-white pointer-events-none">
                                {isGenerated ? 'STENCIL' : 'ORIGINAL'}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                 </div>
             )}
             </>
          ) : (
             // Placeholder State
             <div className="w-full border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-zinc-600 gap-3 min-h-[400px]">
               <div className="w-12 h-12 rounded-full bg-zinc-800/50 flex items-center justify-center">
                 <Eye className="w-6 h-6 text-zinc-600" />
               </div>
               <div className="text-center">
                 <p className="text-zinc-500 font-medium">No image uploaded</p>
                 <p className="text-xs text-zinc-700 mt-1">Upload an image to see the preview</p>
               </div>
             </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-zinc-800/30 border-t border-zinc-800 px-4 py-3">
          <p className="text-zinc-400 text-sm flex items-center gap-2">
            Style: <span className="text-zinc-200 font-medium">{isGenerated ? styleName : '--'}</span>
          </p>
        </div>
      </div>

      {/* 2. DOWNLOAD CARD */}
      <div className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-white text-base mb-4">Download</h3>
        
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            disabled={!isGenerated || isProcessing}
            className={`
              flex-1 py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all duration-200 border
              ${isGenerated && !isProcessing
                ? 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700' 
                : 'bg-zinc-900 text-zinc-600 cursor-not-allowed border-zinc-800'
              }
            `}
          >
            <Printer className="w-4 h-4" />
            Print
          </button>

          <button
            onClick={onDownload}
            disabled={!isGenerated || isProcessing}
            className={`
              flex-[2] py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all duration-200
              ${isGenerated && !isProcessing
                ? 'bg-zinc-200 text-black hover:bg-white shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)]' 
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
              }
            `}
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>
        </div>

        <div className="mt-4 bg-zinc-800/30 rounded-xl p-3 border border-zinc-800/50">
          <p className="text-zinc-400 text-xs leading-relaxed">
            <strong className="text-zinc-300 block mb-1">To edit the stencil in Procreate:</strong>
            Press and hold the stencil image above and select "Copy", then paste it directly into Procreate to edit it
          </p>
        </div>

        <p className="text-center text-zinc-600 text-xs mt-4 font-medium">
          {isGenerated ? "Ready for transfer" : "Complete stencil processing to download"}
        </p>
      </div>

    </div>
  );
};

export default PreviewSection;