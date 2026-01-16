
import React from 'react';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import InputArea from './components/InputArea';
import { useMicrobeMap } from './hooks/useMicrobeMap';

const App: React.FC = () => {
  const {
    messages,
    isTyping,
    isFinished,
    currentNode,
    handleUserInput,
    resetSession,
  } = useMicrobeMap();

  return (
    <div className="text-gray-300 flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-2xl mx-auto flex flex-col h-[90vh] bg-[#0d1117] border border-[#30363d] rounded-lg shadow-2xl">
        <Header />
        <ChatWindow messages={messages} isTyping={isTyping} />
        <InputArea
          onUserInput={handleUserInput}
          onReset={resetSession}
          isFinished={isFinished}
          quickReplies={currentNode?.replies || []}
        />
      </div>
    </div>
  );
};

export default App;
