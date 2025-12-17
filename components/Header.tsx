import React from 'react';
import { PenTool } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="w-full py-6 px-4 flex items-center justify-center border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="p-2 bg-white rounded-lg">
          <PenTool className="w-6 h-6 text-black" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Easy Stencil
        </h1>
      </div>
    </header>
  );
};

export default Header;
