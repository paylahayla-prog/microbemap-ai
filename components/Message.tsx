import React from 'react';
import { Message, MessageType, ReportData } from '../types';

const FinalReport: React.FC<{ data: ReportData }> = ({ data }) => {
  const pathwaySteps = data.pathway
    .map((item) => {
      const questionSimple = item.question
        .split('<br>')[0]
        .replace(
          /What is the result of the |What is the |What are the results on |What is the colony appearance on |What is the hemolysis pattern on |What is the latex agglutination |Are |The absence of spores points towards .* What is the |This K\/A, Citrate-positive profile .* What is the |This profile .* To differentiate, what are the |For Gram-negative cocci, the primary differentiation involves .* What is the |An Oxidase-positive result points to the .* What is the |Glucose fermentation is characteristic of .* What is the /g,
          '',
        )
        .replace(' test?', '')
        .replace(' result?', '')
        .replace(' test result for the Gram-positive bacillus?', '')
        .replace(' test result?', '')
        .replace('?', '');
      return `
        <div class="final-report-grid">
            <span class="font-medium text-gray-400">${questionSimple.charAt(0).toUpperCase() + questionSimple.slice(1)}:</span>
            <span>${item.answer}</span>
        </div>
      `;
    })
    .join('');

  return (
    <div className="bg-[#161b22] p-4 rounded-lg shadow-md border border-cyan-500 text-gray-300">
      <h2 className="text-lg font-bold mb-3 border-b border-[#30363d] pb-2 text-cyan-300">Final Identification Report</h2>
      <div className="space-y-3">
        <div className="final-report-grid">
          <span className="font-semibold text-cyan-400">ID:</span>
          <span className="font-bold text-lg text-white">{data.identification}</span>
        </div>
        <div className="final-report-grid">
          <span className="font-semibold text-cyan-400 align-top">Pathway:</span>
          <div className="space-y-1" dangerouslySetInnerHTML={{ __html: pathwaySteps }} />
        </div>
        <div className="final-report-grid">
          <span className="font-semibold text-cyan-400">Confirmation:</span>
          <span className="text-gray-300">{data.confirmation}</span>
        </div>
      </div>
    </div>
  );
};

interface MessageProps {
  message: Message;
}

const MessageComponent: React.FC<MessageProps> = ({ message }) => {
  const getMessageStyle = () => {
    switch (message.type) {
      case MessageType.USER:
        return 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white self-end';
      case MessageType.WARNING:
        return 'bg-amber-950/80 border border-amber-700/60 text-amber-100 self-start';
      case MessageType.REPORT:
        return 'self-start w-full';
      case MessageType.AI:
      default:
        return 'bg-slate-900/70 border border-slate-800 self-start';
    }
  };

  if (message.type === MessageType.REPORT && message.reportData) {
    return <FinalReport data={message.reportData} />;
  }

  return (
    <div className={`p-3 sm:p-4 rounded-xl max-w-full sm:max-w-xl shadow-md ${getMessageStyle()}`}>
      {message.mediaUrl && (
        <figure className="mb-3 overflow-hidden rounded-lg border border-slate-800 bg-black/30">
          <img
            src={message.mediaUrl}
            alt={message.mediaAlt || 'Attached image'}
            className="w-full max-h-72 object-contain"
          />
        </figure>
      )}
      <div dangerouslySetInnerHTML={{ __html: message.content }} />
    </div>
  );
};

export default MessageComponent;
