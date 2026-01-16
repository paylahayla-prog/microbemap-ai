
import React from 'react';
import { FileTextIcon } from './icons';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/70 p-4 sm:p-5 rounded-t-2xl flex items-start sm:items-center gap-3 sm:gap-4 border-b border-slate-800 flex-shrink-0 backdrop-blur">
      <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-cyan-900/30">
        <FileTextIcon />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg sm:text-xl font-bold text-white">MicrobeMap AI</h1>
        <p className="text-sm text-gray-400 leading-relaxed">
          Responsive microbiology assistant for Gram stains, cultures, and biochemical workflows.
        </p>
      </div>
    </header>
  );
};

export default Header;
