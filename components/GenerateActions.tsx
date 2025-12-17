import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface GenerateActionsProps {
  onGenerate: () => void;
  onReset: () => void;
  isProcessing: boolean;
}

const GenerateActions: React.FC<GenerateActionsProps> = ({
  onGenerate,
  onReset,
  isProcessing
}) => {
  return (
    <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 animate-in fade-in slide-in-from-bottom-8 mt-4 relative">
        <div className="absolute top-4 left-4 font-mono text-zinc-100 font-bold text-sm">
          4
        </div>
        
        <div className="mt-4 md:px-8">
            <button
                onClick={onGenerate}
                disabled={isProcessing}
                className="w-full bg-zinc-500 hover:bg-zinc-400 text-black font-bold py-4 px-6 rounded-xl transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-black/20"
            >
                {isProcessing ? (
                     <>
                        <Loader2 className="w-5 h-5 animate-spin text-black" />
                        Generating...
                     </>
                ) : (
                     <>
                        <Sparkles className="w-5 h-5 fill-black/10" />
                        Create Stencil
                     </>
                )}
            </button>
            
            <div className="mt-4 flex justify-center">
                <button
                    onClick={onReset}
                    disabled={isProcessing}
                    className="text-zinc-100 font-bold hover:text-white transition-colors text-sm py-2 px-4 rounded-lg hover:bg-zinc-800/50"
                >
                    Reset
                </button>
            </div>
        </div>
    </div>
  );
};

export default GenerateActions;