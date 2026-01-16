
import React from 'react';

interface QuickRepliesProps {
  replies: string[];
  onReplyClick: (reply: string) => void;
}

const QuickReplies: React.FC<QuickRepliesProps> = ({ replies, onReplyClick }) => {
  if (!replies || replies.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap sm:flex-nowrap gap-2 mb-3 overflow-x-auto pb-1">
      {replies.map((reply, index) => (
        <button
          key={index}
          onClick={() => onReplyClick(reply)}
          className="transition-all duration-200 ease-in-out bg-slate-900/70 border border-slate-800 hover:border-cyan-500/60 hover:text-white text-xs sm:text-sm text-gray-300 py-1.5 px-3 rounded-full"
        >
          {reply}
        </button>
      ))}
    </div>
  );
};

export default QuickReplies;
