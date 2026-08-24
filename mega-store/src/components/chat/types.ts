export type MessageStatus = 'enviando' | 'enviado' | 'lido' | 'erro';

export interface Attachment {
  id: string;
  kind: 'image' | 'file' | 'audio';
  name: string;
  size: number;
  mime: string;
  url: string;
  duration?: number;
}

export interface ChatMessage {
  id: string;
  author: 'cliente' | 'assistente' | 'atendente' | 'sistema';
  text?: string;
  attachments?: Attachment[];
  at: number;
  status?: MessageStatus;
  products?: string[];
  quickReplies?: string[];
}
