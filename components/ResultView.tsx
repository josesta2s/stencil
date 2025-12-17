import React from 'react';
import { Download, RefreshCw, ArrowLeft, Printer } from 'lucide-react';
import { StencilResult } from '../types';

interface ResultViewProps {
  result: StencilResult;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, onReset }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = result.stencilImage;
    link.download = `easy-stencil-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
          printWindow.document.write(`
            <html>
              <head>
                <title>Print Stencil</title>
                <style>
                  body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; }
                  img { max-width: 100%; max-height: 100%; }
                </style>
              </head>
              <body>
                <img src="${result.stencilImage}" onload="window.print();window.close()" />
              </body>
            </html>
          `);
          printWindow.document.close();
      }
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500">
      
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between mb-8 gap-4">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Upload Another
        </button>
        <div className="flex gap-3">
          <button
             onClick={handlePrint}
             className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors border border-zinc-700"
          >
             <Printer className="w-4 h-4" />
             <span className="hidden sm:inline">Print</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg hover:bg-zinc-200 transition-colors font-medium shadow-lg shadow-white/5"
          >
            <Download className="w-4 h-4" />
            Download Stencil
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Original Image */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden p-2 group">
          <div className="bg-zinc-950/50 rounded-xl overflow-hidden relative aspect-square md:aspect-[4/3] flex items-center justify-center">
             <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-white z-10">
                ORIGINAL
             </div>
             <img 
               src={result.originalImage} 
               alt="Original" 
               className="w-full h-full object-contain"
             />
          </div>
        </div>

        {/* Stencil Result */}
        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl overflow-hidden p-2 relative shadow-2xl shadow-blue-500/5 group">
           <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-purple-500/10 opacity-50 pointer-events-none rounded-2xl" />
           <div className="bg-white rounded-xl overflow-hidden relative aspect-square md:aspect-[4/3] flex items-center justify-center">
             <div className="absolute top-4 left-4 bg-zinc-900/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-zinc-900 font-bold z-10 border border-zinc-200">
                STENCIL
             </div>
             <img 
               src={result.stencilImage} 
               alt="Generated Stencil" 
               className="w-full h-full object-contain mix-blend-multiply"
             />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
