
import React from 'react';

const TypingIndicator: React.FC = () => {
  return (
    <div className="self-start pl-4 pb-4">
      <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3 inline-flex items-center space-x-1.5">
        <span className="h-2 w-2 bg-gray-400 rounded-full block animate-bounce [animation-delay:-0.32s]"></span>
        <span className="h-2 w-2 bg-gray-400 rounded-full block animate-bounce [animation-delay:-0.16s]"></span>
        <span className="h-2 w-2 bg-gray-400 rounded-full block animate-bounce"></span>
      </div>
    </div>
  );
};

export default TypingIndicator;
