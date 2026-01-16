
export enum MessageType {
  USER = 'user',
  AI = 'ai',
  WARNING = 'warning',
  REPORT = 'report',
}

export interface ReportData {
  identification: string;
  pathway: HistoryItem[];
  confirmation: string;
}

export interface Message {
  id: string;
  type: MessageType;
  content: string;
  reportData?: ReportData;
  mediaUrl?: string;
  mediaAlt?: string;
}

export interface HistoryItem {
  question: string;
  answer: string;
}

export interface DiagnosticState {
  history: HistoryItem[];
  currentQuestionKey: string;
}

export interface BaseNode {
  question: string;
  isWarning?: boolean;
}

export interface QuestionNode extends BaseNode {
  isReport?: never;
  replies: string[];
  next: (answer: string, history: HistoryItem[]) => string;
}

export interface ReportNode {
  isReport: true;
  id: string;
  confirmation: string;
  question?: never;
}

export interface EndNode extends BaseNode {
  isReport?: never;
  replies?: never;
  next?: never;
}

export type KnowledgeNode = QuestionNode | ReportNode | EndNode;

export interface KnowledgeBase {
  [key: string]: KnowledgeNode;
}

export type VisionMode = 'culture' | 'ast';
