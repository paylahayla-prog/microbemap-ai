
import React from 'react';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import InputArea from './components/InputArea';
import { useMicrobeMap } from './hooks/useMicrobeMap';
import VisionPanel from './components/VisionPanel';
import { MessageType } from './types';

const App: React.FC = () => {
  const {
    messages,
    isTyping,
    isFinished,
    currentNode,
    handleUserInput,
    resetSession,
    appendMessages,
  } = useMicrobeMap();

  const handleVisionAnalysis = (payload: { text: string; imageUrl: string; mode: 'culture' | 'ast' }) => {
    const baseId = Date.now().toString();
    const uploadLabel =
      payload.mode === 'ast'
        ? 'Uploaded antibiogram image for Gemini to read disk/CMI sensitivity.'
        : 'Uploaded culture/Gram/biochemical image for Gemini interpretation.';
    appendMessages([
      {
        id: `${baseId}-upload`,
        type: MessageType.USER,
        content: uploadLabel,
        mediaUrl: payload.imageUrl,
        mediaAlt: 'Uploaded lab image',
      },
      {
        id: `${baseId}-vision`,
        type: MessageType.AI,
        content: payload.text,
        mediaUrl: payload.imageUrl,
        mediaAlt: 'Gemini vision interpretation',
      },
    ]);
  };

  return (
    <div className="app-shell text-gray-200 min-h-screen">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 lg:py-10 grid gap-4 lg:gap-6 grid-cols-1 xl:grid-cols-[1.75fr_1.25fr] items-start">
        <div className="app-card flex flex-col min-h-[70vh] order-1">
          <Header />
          <div className="flex flex-col flex-1 overflow-hidden">
            <ChatWindow messages={messages} isTyping={isTyping} />
            <InputArea
              onUserInput={handleUserInput}
              onReset={resetSession}
              isFinished={isFinished}
              quickReplies={currentNode?.replies || []}
            />
          </div>
        </div>

        <div className="app-card min-h-[320px] order-2">
          <VisionPanel onAnalysis={handleVisionAnalysis} />
        </div>
      </div>
    </div>
  );
};

export default App;
