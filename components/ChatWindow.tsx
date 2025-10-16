
import React, { useRef, useEffect } from 'react';
import { Conversation } from '../types';
import ChatMessage from './ChatMessage';
import MessageInput from './MessageInput';

interface ChatWindowProps {
  conversation: Conversation;
  isLoading: boolean;
  onSendMessage: (text: string, file?: File) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ conversation, isLoading, onSendMessage }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [conversation.messages]);

  return (
    <div className="flex flex-col flex-1 h-full">
      <header className="p-4 border-b border-gray-700/50 bg-gray-900/30 backdrop-blur-sm">
        <h1 className="text-xl font-semibold text-white truncate">{conversation.title}</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {conversation.messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
         {isLoading && (
            <div className="flex items-center space-x-2 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-indigo-500/50"></div>
                <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-700/50 bg-gray-900/30 backdrop-blur-sm">
        <MessageInput onSendMessage={onSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default ChatWindow;
