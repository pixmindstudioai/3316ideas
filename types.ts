
export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}
