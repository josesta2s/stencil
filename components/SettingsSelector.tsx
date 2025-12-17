import React from 'react';
import { BackgroundMode, StencilSize } from '../types';
import { Tooltip } from './Tooltip';

interface SettingsSelectorProps {
  lineColor: string;
  onLineColorChange: (val: string) => void;
  backgroundMode: BackgroundMode;
  onBackgroundModeChange: (mode: BackgroundMode) => void;
  backgroundColor: string;
  onBackgroundColorChange: (color: string) => void;
  size: StencilSize;
  onSizeChange: (size: StencilSize) => void;
  contrast: number;
  onContrastChange: (val: number) => void;
  gradientColors: [string, string];
  onGradientColorsChange: (colors: [string, string]) => void;
  disabled?: boolean;
}

const COLORS = [
  { id: 'black', value: '#000000', label: 'Black' },
  { id: 'red', value: '#ef4444', label: 'Red' },
  { id: 'blue', value: '#3b82f6', label: 'Blue' },
  { id: 'green', value: '#22c55e', label: 'Green' },
];

const SIZES: { id: StencilSize; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: '4x6', label: '4" x 6"' },
  { id: '6x8', label: '6" x 8"' },
  { id: '8x11', label: '8" x 11"' },
  { id: '11x14', label: '11" x 14"' },
];

const SettingsSelector: React.FC<SettingsSelectorProps> = ({
  lineColor,
  onLineColorChange,
  backgroundMode,
  onBackgroundModeChange,
  backgroundColor,
  onBackgroundColorChange,
  size,
  onSizeChange,
  contrast,
  onContrastChange,
  gradientColors,
  onGradientColorsChange,
  disabled
}) => {
  return (
    <div className={`w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 animate-in fade-in slide-in-from-bottom-6 mt-4 transition-opacity ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <span className="font-mono text-zinc-600 font-bold text-sm">3</span>
        <h2 className="text-xl font-bold text-white">Stencil Settings</h2>
      </div>

      {/* Settings Container */}
      <div className="space-y-6">
        
        {/* Output Size */}
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 relative">
           <div className="flex items-center mb-1">
             <div className="font-semibold text-white">Output Size</div>
             <Tooltip content="Determines the aspect ratio and dimensions of the final stencil. 'Original' keeps the source ratio; others optimize for standard paper sizes." />
           </div>
           <div className="text-sm text-zinc-400 mb-4">Choose the aspect ratio/size.</div>
           
           <div className="flex flex-wrap gap-2">
              {SIZES.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onSizeChange(item.id)}
                    disabled={disabled}
                    className={`
                        py-3 px-4 rounded-xl border-2 font-medium transition-all text-sm flex-grow md:flex-grow-0
                        ${size === item.id 
                           ? 'border-zinc-400 bg-zinc-700/50 text-white' 
                           : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/50 text-zinc-400'
                        }
                    `}
                  >
                    {item.label}
                  </button>
              ))}
           </div>
        </div>

        {/* Contrast Slider */}
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 relative">
           <div className="flex justify-between items-center mb-1">
              <div className="flex items-center">
                 <div className="font-semibold text-white">Contrast</div>
                 <Tooltip content="Adjusts line boldness. Higher contrast creates thicker, distinct lines for easier stenciling. Lower contrast preserves fine delicate details." />
              </div>
              <span className="text-xs font-mono bg-zinc-900 px-2 py-0.5 rounded text-zinc-400">
                {contrast > 0 ? `+${contrast}` : contrast}
              </span>
           </div>
           <div className="text-sm text-zinc-400 mb-4">Adjust line boldness and separation.</div>
           
           <input
              type="range"
              min="-100"
              max="100"
              step="10"
              value={contrast}
              disabled={disabled}
              onChange={(e) => onContrastChange(parseInt(e.target.value))}
              className="w-full h-2 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-white"
           />
           <div className="flex justify-between mt-2 text-[10px] text-zinc-600 uppercase tracking-wider font-medium">
              <span>Fine</span>
              <span>Bold</span>
           </div>
        </div>

        {/* Color Picker */}
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 relative">
          <div className="flex items-center mb-1">
             <div className="font-semibold text-white">Stencil Line Color</div>
             <Tooltip content="Select the color of the stencil lines. Useful if you're visualizing for specific transfer paper (e.g., purple/blue) or need red lines." />
          </div>
          <div className="text-sm text-zinc-400 mb-4">Pick the line color.</div>
          
          <div className="flex gap-3">
            {COLORS.map((color) => {
              const isSelected = lineColor === color.value;
              return (
                <button
                  key={color.id}
                  onClick={() => onLineColorChange(color.value)}
                  disabled={disabled}
                  className={`
                    w-16 h-12 rounded-lg border-2 flex items-center justify-center transition-all
                    ${isSelected ? 'border-zinc-400 bg-zinc-700/50' : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/50'}
                  `}
                  aria-label={`Select ${color.label} color`}
                >
                  <div 
                    className="w-6 h-6 rounded-full shadow-sm"
                    style={{ backgroundColor: color.value }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Background Mode */}
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 relative">
           <div className="flex items-center mb-1">
             <div className="font-semibold text-white">Background</div>
             <Tooltip content="Choose 'Solid White' for printing, 'Transparent' for digital compositing, or 'Gradient' to see how the stencil looks on skin-like tones or colors." />
           </div>
           <div className="text-sm text-zinc-400 mb-4">Choose background style.</div>

           <div className="flex flex-col sm:flex-row gap-3">
              <button
                 onClick={() => onBackgroundModeChange('white')}
                 disabled={disabled}
                 className={`
                    flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all
                    ${backgroundMode === 'white' ? 'border-zinc-400 bg-zinc-700/50 text-white' : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/50 text-zinc-400'}
                 `}
              >
                Solid White
              </button>
              <button
                 onClick={() => onBackgroundModeChange('transparent')}
                 disabled={disabled}
                 className={`
                    flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all
                    ${backgroundMode === 'transparent' ? 'border-zinc-400 bg-zinc-700/50 text-white' : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/50 text-zinc-400'}
                 `}
              >
                Transparent
              </button>
              <button
                 onClick={() => onBackgroundModeChange('gradient')}
                 disabled={disabled}
                 className={`
                    flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all
                    ${backgroundMode === 'gradient' ? 'border-zinc-400 bg-zinc-700/50 text-white' : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/50 text-zinc-400'}
                 `}
              >
                Gradient
              </button>
           </div>
           
           {backgroundMode === 'gradient' && (
             <div className="mt-4 animate-in fade-in slide-in-from-top-2 p-3 bg-zinc-900/50 rounded-lg border border-zinc-800 relative">
               <div className="flex items-center mb-2">
                 <div className="text-xs font-medium text-zinc-300">Gradient Colors</div>
                 <Tooltip content="Customize the start and end colors of the background gradient." />
               </div>
               <div className="flex items-center gap-4">
                 <div className="flex-1">
                   <label className="text-[10px] uppercase text-zinc-500 font-bold mb-1 block">Start Color</label>
                   <div className="flex items-center gap-2 bg-zinc-800 rounded-lg p-1.5 border border-zinc-700 focus-within:border-zinc-500 transition-colors">
                     <input 
                       type="color" 
                       value={gradientColors[0]}
                       onChange={(e) => onGradientColorsChange([e.target.value, gradientColors[1]])}
                       className="w-8 h-8 rounded cursor-pointer bg-transparent p-0 border-0"
                     />
                     <span className="text-xs font-mono text-zinc-400 uppercase">{gradientColors[0]}</span>
                   </div>
                 </div>
                 <div className="flex-1">
                   <label className="text-[10px] uppercase text-zinc-500 font-bold mb-1 block">End Color</label>
                    <div className="flex items-center gap-2 bg-zinc-800 rounded-lg p-1.5 border border-zinc-700 focus-within:border-zinc-500 transition-colors">
                     <input 
                       type="color" 
                       value={gradientColors[1]}
                       onChange={(e) => onGradientColorsChange([gradientColors[0], e.target.value])}
                       className="w-8 h-8 rounded cursor-pointer bg-transparent p-0 border-0"
                     />
                     <span className="text-xs font-mono text-zinc-400 uppercase">{gradientColors[1]}</span>
                   </div>
                 </div>
               </div>
             </div>
           )}
        </div>

      </div>

    </div>
  );
};

export default SettingsSelector;