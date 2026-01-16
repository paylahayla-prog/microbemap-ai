
import { useState, useEffect, useCallback } from 'react';
import { Message, MessageType, DiagnosticState, QuestionNode, ReportNode, KnowledgeNode } from '../types';
import { KNOWLEDGE_BASE } from '../constants/knowledgeBase';

const isQuestionNode = (node: KnowledgeNode): node is QuestionNode => {
    return 'replies' in node && Array.isArray(node.replies);
};

const isReportNode = (node: KnowledgeNode): node is ReportNode => {
    return 'isReport' in node && node.isReport === true;
};

export const useMicrobeMap = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [diagnosticState, setDiagnosticState] = useState<DiagnosticState>({
        history: [],
        currentQuestionKey: 'initial',
    });
    const [isTyping, setIsTyping] = useState(false);
    const [isFinished, setIsFinished] = useState(false);

    const processState = useCallback((stateKey: string, currentHistory: any[]) => {
        const node = KNOWLEDGE_BASE[stateKey] || KNOWLEDGE_BASE['unknown_path'];
        setDiagnosticState(prevState => ({ ...prevState, currentQuestionKey: stateKey }));

        setIsTyping(true);

        setTimeout(() => {
            setIsTyping(false);
            if (isReportNode(node)) {
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    type: MessageType.REPORT,
                    content: '',
                    reportData: {
                        identification: node.id,
                        confirmation: node.confirmation,
                        pathway: currentHistory
                    }
                }, {
                    id: (Date.now() + 1).toString(),
                    type: MessageType.AI,
                    content: 'Please use the reset button to start a new identification session.'
                }]);
                setIsFinished(true);
            } else {
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    type: node.isWarning ? MessageType.WARNING : MessageType.AI,
                    content: node.question,
                }]);
            }
        }, 800);
    }, []);

    const resetSession = useCallback(() => {
        setMessages([]);
        setDiagnosticState({ history: [], currentQuestionKey: 'initial' });
        setIsFinished(false);
        setIsTyping(true);
        setTimeout(() => {
            setIsTyping(false);
            const initialNode = KNOWLEDGE_BASE['initial'];
            if (!isReportNode(initialNode)) {
                 setMessages([{
                    id: Date.now().toString(),
                    type: MessageType.AI,
                    content: initialNode.question,
                }]);
            }
        }, 400);
    }, []);

    useEffect(() => {
        resetSession();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleUserInput = (answer: string) => {
        if (!answer || isFinished) return;

        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            type: MessageType.USER,
            content: answer
        }]);

        const currentNode = KNOWLEDGE_BASE[diagnosticState.currentQuestionKey];
        
        if (isQuestionNode(currentNode)) {
            let updatedHistory = diagnosticState.history;
            if (diagnosticState.currentQuestionKey !== 'contradiction_hektoen_tsi') {
                 updatedHistory = [...diagnosticState.history, { question: currentNode.question, answer }];
                 setDiagnosticState(prevState => ({...prevState, history: updatedHistory}));
            }
            
            const nextStateKey = currentNode.next(answer.toLowerCase(), updatedHistory);

            if (nextStateKey === 'initial') {
                resetSession();
                return;
            }
            processState(nextStateKey, updatedHistory);
        }
    };
    
    const currentNode = KNOWLEDGE_BASE[diagnosticState.currentQuestionKey];

    const appendMessages = useCallback((newMessages: Message[]) => {
        if (!newMessages || newMessages.length === 0) return;
        setMessages(prev => [...prev, ...newMessages]);
    }, []);
    
    return {
        messages,
        isTyping,
        isFinished,
        currentNode: isQuestionNode(currentNode) ? currentNode : null,
        handleUserInput,
        resetSession,
        appendMessages,
    };
};
