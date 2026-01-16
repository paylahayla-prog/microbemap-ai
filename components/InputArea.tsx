
import React, { useState } from 'react';
import { SendIcon, ResetIcon } from './icons';
import QuickReplies from './QuickReplies';

interface InputAreaProps {
  onUserInput: (input: string) => void;
  onReset: () => void;
  isFinished: boolean;
  quickReplies: string[];
}

const InputArea: React.FC<InputAreaProps> = ({ onUserInput, onReset, isFinished, quickReplies }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim() && !isFinished) {
      onUserInput(inputValue.trim());
      setInputValue('');
    }
  };

  const handleQuickReplyClick = (reply: string) => {
    onUserInput(reply);
    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t border-slate-800 bg-slate-900/60 backdrop-blur rounded-b-2xl">
      <QuickReplies replies={quickReplies} onReplyClick={handleQuickReplyClick} />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isFinished}
          placeholder={isFinished ? 'Reset to begin a new diagnosis.' : 'Enter test result or type freely...'}
          className="w-full p-3 bg-slate-950/70 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white disabled:opacity-50"
        />
        <div className="flex gap-2 sm:w-auto w-full">
          <button
            onClick={handleSend}
            disabled={isFinished}
            className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-4 py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SendIcon />
          </button>
          <button
            onClick={onReset}
            className="w-full sm:w-auto bg-transparent border border-red-600 text-red-300 hover:bg-red-600/10 font-semibold px-4 py-3 rounded-xl transition-colors"
          >
            <ResetIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputArea;
