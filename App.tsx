
import React, { useState, useEffect, useCallback } from 'react';
import { Conversation, Message } from './types';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { getChatResponse } from './services/geminiService';

const App: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      const storedConversations = localStorage.getItem('conversations');
      if (storedConversations) {
        setConversations(JSON.parse(storedConversations));
      }
      const storedActiveId = localStorage.getItem('activeConversationId');
      if (storedActiveId) {
        setActiveConversationId(JSON.parse(storedActiveId));
      }
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('conversations', JSON.stringify(conversations));
      if (activeConversationId) {
        localStorage.setItem('activeConversationId', JSON.stringify(activeConversationId));
      }
    } catch (error) {
      console.error("Failed to save to localStorage", error);
    }
  }, [conversations, activeConversationId]);

  const handleNewChat = () => {
    const newConversation: Conversation = {
      id: `conv-${Date.now()}`,
      title: 'New Chat',
      messages: [],
    };
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  const handleSendMessage = useCallback(async (text: string, file?: File) => {
    if (!activeConversationId || isLoading) return;

    const userMessage: Message = { id: `msg-${Date.now()}`, text, sender: 'user' };

    setConversations(prev =>
      prev.map(c =>
        c.id === activeConversationId
          ? { ...c, messages: [...c.messages, userMessage], title: c.messages.length === 0 ? text.substring(0, 30) + '...' : c.title }
          : c
      )
    );

    setIsLoading(true);

    try {
      const currentConversation = conversations.find(c => c.id === activeConversationId);
      const history = currentConversation ? currentConversation.messages : [];
      
      const aiResponseText = await getChatResponse(text, history, file);

      const aiMessage: Message = { id: `msg-${Date.now() + 1}`, text: aiResponseText, sender: 'ai' };

      setConversations(prev =>
        prev.map(c =>
          c.id === activeConversationId ? { ...c, messages: [...c.messages, aiMessage] } : c
        )
      );
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'ai',
      };
      setConversations(prev =>
        prev.map(c =>
          c.id === activeConversationId ? { ...c, messages: [...c.messages, errorMessage] } : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeConversationId, conversations, isLoading]);

  return (
    <div className="flex h-screen font-sans text-white bg-gray-900 overflow-hidden">
       <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-900/30 via-gray-900 to-gray-900 animate-gradient-xy -z-10"></div>
       <style>{`
          @keyframes gradient-xy {
              0%, 100% {
                  background-size: 400% 400%;
                  background-position: 0% 50%;
              }
              50% {
                  background-size: 200% 200%;
                  background-position: 100% 50%;
              }
          }
          .animate-gradient-xy {
              animation: gradient-xy 15s ease infinite;
          }
       `}</style>

      <Sidebar
        conversations={conversations}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        activeConversationId={activeConversationId}
      />
      <main className="flex-1 flex flex-col h-full">
        {activeConversation ? (
          <ChatWindow
            conversation={activeConversation}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h1 className="text-4xl font-bold text-gray-300">AI B2B Viral Video Strategist</h1>
            <p className="mt-4 text-lg text-gray-500">Create a new chat to start strategizing.</p>
             <button
                onClick={handleNewChat}
                className="mt-6 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-500 transition-colors duration-300"
              >
                Start New Chat
              </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
