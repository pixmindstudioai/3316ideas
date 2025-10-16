import React from 'react';
import { Conversation } from '../types';
import { PlusIcon, MessageIcon } from './icons/Icons';

interface SidebarProps {
  conversations: Conversation[];
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  activeConversationId: string | null;
}

const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  onNewChat,
  onSelectConversation,
  activeConversationId,
}) => {
  return (
    <aside className="w-64 bg-gray-900/50 backdrop-blur-sm border-e border-gray-700/50 flex flex-col p-4">
      <button
        onClick={onNewChat}
        className="flex items-center justify-center w-full px-4 py-3 mb-4 text-sm font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-500 transition-colors duration-200"
      >
        <PlusIcon className="w-5 h-5 ms-2" />
        New Chat
      </button>
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Recent Chats</h2>
      <div className="flex-1 overflow-y-auto pe-1">
        <ul className="space-y-2">
          {conversations.map(conv => (
            <li key={conv.id}>
              <button
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full text-start px-3 py-2 rounded-md text-sm transition-colors duration-200 ${
                  activeConversationId === conv.id
                    ? 'bg-gray-700/70 text-white'
                    : 'text-gray-300 hover:bg-gray-800/50'
                }`}
              >
                <div className="flex items-center">
                    <MessageIcon className="w-4 h-4 ms-3 text-gray-400"/>
                    <span className="truncate">{conv.title}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;