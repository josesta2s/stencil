import React, { useState, useEffect } from 'react';
import { CheckCircle2, User, Palette, PenTool, Grip, Star, Scan, Pencil, Sparkles, Layers, Terminal } from 'lucide-react';
import { StencilStyle } from '../types';
import { Tooltip } from './Tooltip';

interface StyleSelectorProps {
  styles: StencilStyle[];
  selectedStyleId: string;
  onSelectStyle: (id: string) => void;
  strength: number;
  onStrengthChange: (val: number) => void;
  disabled?: boolean;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({
  styles,
  selectedStyleId,
  onSelectStyle,
  strength,
  onStrengthChange,
  disabled
}) => {
  const [showPrompt, setShowPrompt] = useState(false);

  // Reset prompt visibility when style changes
  useEffect(() => {
    setShowPrompt(false);
  }, [selectedStyleId]);
  
  // Helper to get a consistent icon for the style
  const getIconForStyle = (id: string) => {
      switch(id) {
          case 'darwin': return <User className="w-8 h-8 text-zinc-200" />;
          case 'stiven': return <PenTool className="w-8 h-8 text-zinc-200" />;
          case 'andres': return <Sparkles className="w-8 h-8 text-zinc-200" />;
          case 'adrian': return <Palette className="w-8 h-8 text-zinc-200" />;
          case 'stippling': return <Grip className="w-8 h-8 text-zinc-200" />;
          case 'recommended': return <Star className="w-8 h-8 text-yellow-500 fill-yellow-500/20" />;
          case 'freehand-outline': return <Pencil className="w-8 h-8 text-zinc-200" />;
          case 'outline': return <Scan className="w-8 h-8 text-zinc-200" />;
          default: return <Sparkles className="w-8 h-8 text-zinc-200" />;
      }
  };

  return (
    <div className={`w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 transition-opacity ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-zinc-600 font-bold text-sm">2</span>
            <h2 className="text-xl font-bold text-white">Stencil Style</h2>
            <Tooltip content="Select a processing style. 'Recomendado' provides maximum professional detail, while others mimic specific artists or techniques." />
          </div>
          <p className="text-zinc-400 text-sm">Select your preferred stencil style</p>
        </div>
      </div>

      {/* Grid of Styles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
        {styles.map((style) => {
          const isSelected = selectedStyleId === style.id;
          const isDefault = style.id === 'recommended';
          
          return (
            <div
              key={style.id}
              onClick={() => !disabled && onSelectStyle(style.id)}
              className={`
                relative flex flex-col p-4 rounded-xl text-left transition-all duration-200 group cursor-pointer
                ${isSelected 
                  ? 'bg-zinc-800 border-2 border-white' 
                  : 'bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700'
                }
              `}
            >
              {/* Default Badge */}
              {isDefault && (
                <span className={`
                  absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border
                  ${isSelected 
                    ? 'bg-zinc-700 text-zinc-300 border-zinc-600' 
                    : 'bg-zinc-800 text-zinc-500 border-zinc-700'
                  }
                `}>
                  Default
                </span>
              )}

              <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`
                    w-12 h-12 rounded-lg flex items-center justify-center shrink-0 mt-1
                    ${isSelected ? 'bg-zinc-700' : 'bg-zinc-800 group-hover:bg-zinc-700'}
                  `}>
                    {getIconForStyle(style.id)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 mb-0.5">
                      <span className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-zinc-200'}`}>
                        {style.name}
                      </span>
                      {isSelected && <CheckCircle2 className="w-3 h-3 text-blue-500 fill-blue-500/20" />}
                    </div>
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">{style.description}</p>
                    
                    {/* Prompt Toggle Button */}
                    {isSelected && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowPrompt(!showPrompt);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-700/50 text-[10px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        <Terminal className="w-3 h-3" />
                        {showPrompt ? 'Hide System Prompt' : 'View System Prompt'}
                      </button>
                    )}
                  </div>
              </div>

              {/* Expanded Prompt View */}
              {isSelected && showPrompt && (
                 <div className="mt-3 p-3 bg-black/40 rounded-lg border border-zinc-800 animate-in fade-in slide-in-from-top-1 cursor-text" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 mb-2 text-zinc-500 text-[10px] uppercase font-bold tracking-wider">
                       <Terminal className="w-3 h-3" />
                       System Prompt
                    </div>
                    <pre className="text-[10px] font-mono text-zinc-400 whitespace-pre-wrap leading-relaxed break-words">
                      {style.promptModifier}
                    </pre>
                 </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Improved Detail Level Control */}
      <div className="bg-zinc-950/30 rounded-xl p-5 border border-zinc-800/50">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-zinc-400" />
            <label className="text-sm font-semibold text-white">Detail Level</label>
            <Tooltip content="Controls the density of lines and shading. Low values produce clean outlines; high values capture texture and depth." />
          </div>
          <span className="text-xs font-mono bg-zinc-900 px-2 py-1 rounded text-zinc-300 border border-zinc-800">
            {(strength * 100).toFixed(0)}%
          </span>
        </div>

        {/* Dynamic Description Box */}
        <div className="mb-5 text-xs text-zinc-400 bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800/50 flex items-center gap-2 transition-all">
            {strength < 0.35 && <span className="text-blue-400 font-bold tracking-wide">MINIMAL:</span>}
            {strength >= 0.35 && strength < 0.7 && <span className="text-green-400 font-bold tracking-wide">BALANCED:</span>}
            {strength >= 0.7 && <span className="text-purple-400 font-bold tracking-wide">INTRICATE:</span>}
            
            <span className="truncate">
                {strength < 0.35 && "Basic outlines. Best for simple stencils."}
                {strength >= 0.35 && strength < 0.7 && "Good mix of outline and shading details."}
                {strength >= 0.7 && "High fidelity with texture hatching and stippling."}
            </span>
        </div>

        {/* Custom Range Slider */}
        <div className="relative h-6 flex items-center mb-6 select-none group">
            {/* Track Background */}
            <div className="absolute w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                {/* Active Gradient Track */}
                <div 
                   className="h-full bg-gradient-to-r from-blue-500 via-green-500 to-purple-500 transition-all duration-150 ease-out"
                   style={{ width: `${strength * 100}%` }}
                />
            </div>
            
            {/* Native Input (Hidden but functional) */}
            <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={strength}
                disabled={disabled}
                onChange={(e) => onStrengthChange(parseFloat(e.target.value))}
                className="absolute w-full h-6 opacity-0 cursor-pointer z-20"
                aria-label="Detail Level"
            />
            
            {/* Visual Thumb Handle */}
            <div 
                className="absolute h-5 w-5 bg-white rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)] border-2 border-zinc-200 pointer-events-none transition-all duration-75 ease-out z-10 group-hover:scale-110"
                style={{ left: `calc(${strength * 100}% - 10px)` }}
            />
        </div>

        {/* Quick Presets */}
        <div className="grid grid-cols-3 gap-2">
            {[
                { label: 'Clean', value: 0.2 },
                { label: 'Standard', value: 0.5 },
                { label: 'Heavy', value: 0.9 }
            ].map((preset) => (
                <button
                    key={preset.label}
                    onClick={() => onStrengthChange(preset.value)}
                    disabled={disabled}
                    className={`
                        py-2 text-xs font-medium rounded-lg border transition-all
                        ${Math.abs(strength - preset.value) < 0.1 
                            ? 'bg-zinc-700 text-white border-zinc-500 shadow-sm' 
                            : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-300'
                        }
                    `}
                >
                    {preset.label}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default StyleSelector;