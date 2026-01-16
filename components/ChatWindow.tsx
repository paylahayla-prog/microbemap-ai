
import React, { useRef, useEffect } from 'react';
import MessageComponent from './Message';
import TypingIndicator from './TypingIndicator';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isTyping: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isTyping }) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 p-4 md:p-5 overflow-y-auto flex flex-col space-y-4 min-h-[50vh]">
      {messages.map((msg) => (
        <MessageComponent key={msg.id} message={msg} />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={chatEndRef} />
    </div>
  );
};

export default ChatWindow;
