import React, { useState, useMemo } from 'react';
import { Search, Calendar, Download, Trash2, Clock, FileJson } from 'lucide-react';
import { StencilHistoryItem } from '../types';

interface HistorySectionProps {
  history: StencilHistoryItem[];
  onDelete: (id: string) => void;
}

const HistorySection: React.FC<HistorySectionProps> = ({ history, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = useMemo(() => {
    return history.filter(item => {
      const dateStr = new Date(item.date).toLocaleDateString();
      const searchLower = searchTerm.toLowerCase();
      return (
        item.styleName.toLowerCase().includes(searchLower) ||
        dateStr.includes(searchLower)
      );
    }).sort((a, b) => b.date - a.date); // Newest first
  }, [history, searchTerm]);

  const handleDownload = (item: StencilHistoryItem) => {
    const link = document.createElement('a');
    link.href = item.stencilImage;
    link.download = `stencil-${item.styleName.toLowerCase()}-${item.date}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportHistory = () => {
    try {
      const dataStr = JSON.stringify(history, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `easy-stencil-history-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export history:", err);
    }
  };

  if (history.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-5xl mt-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-baseline gap-3">
          <h2 className="text-2xl font-bold text-white">My Stencils</h2>
          <span className="text-zinc-500 font-mono text-sm">{history.length} images</span>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative flex-grow md:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-zinc-500" />
            </div>
            <input
              type="text"
              placeholder="Search by style or date..."
              className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block pl-10 p-2.5 placeholder-zinc-600 transition-colors hover:border-zinc-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Export Button */}
          <button 
            onClick={handleExportHistory}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
            title="Export history to JSON"
          >
            <FileJson className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          {/* Filter Button (Visual only for now) */}
          <button className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white rounded-xl text-sm font-medium transition-colors whitespace-nowrap">
            <Calendar className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">Filter by date</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {filteredHistory.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="group relative bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-600 transition-all duration-300"
            >
              {/* Image Aspect Ratio Container */}
              <div className="aspect-[4/5] p-4 flex items-center justify-center bg-[linear-gradient(45deg,#1f1f22_25%,transparent_25%,transparent_75%,#1f1f22_75%,#1f1f22),linear-gradient(45deg,#1f1f22_25%,transparent_25%,transparent_75%,#1f1f22_75%,#1f1f22)] bg-[length:20px_20px] bg-[position:0_0,10px_10px]">
                <img 
                  src={item.stencilImage} 
                  alt={`${item.styleName} stencil`}
                  className="w-full h-full object-contain mix-blend-normal group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2">
                 <button 
                   onClick={() => handleDownload(item)}
                   className="bg-white text-black px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200"
                 >
                   <Download className="w-3 h-3" />
                   Download
                 </button>
                 <button 
                   onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                   className="text-red-400 hover:text-red-300 bg-red-950/50 px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 delay-75 border border-red-900/50"
                 >
                   <Trash2 className="w-3 h-3" />
                   Delete
                 </button>
              </div>

              {/* Info Footer */}
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-zinc-950/90 backdrop-blur-sm border-t border-zinc-800">
                <div className="flex items-center justify-between">
                   <span className="text-xs font-semibold text-zinc-200 truncate">{item.styleName}</span>
                   <span className="text-[10px] text-zinc-500 font-mono">{new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full py-12 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-zinc-500">
           <Search className="w-8 h-8 mb-3 opacity-50" />
           <p>No stencils found matching your search.</p>
        </div>
      )}

    </div>
  );
};

export default HistorySection;