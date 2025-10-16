import React, { useState } from 'react';
import { Message } from '../types';
import { CopyIcon, SpeakerIcon, DownloadIcon } from './icons/Icons';
import { generateSpeech } from '../services/geminiService';
import { playAudio } from '../utils/audioUtils';
import { downloadTextFile } from '../utils/fileUtils';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const isUser = message.sender === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
  };

  const handleSpeak = async () => {
    setIsSpeaking(true);
    const audio = await generateSpeech(message.text);
    if (audio) {
      await playAudio(audio);
    }
    setIsSpeaking(false);
  };
  
  const handleDownload = () => {
      downloadTextFile(message.text, `ai-strategist-${Date.now()}.txt`);
  }

  return (
    <div className={`flex items-start gap-4 ${isUser ? 'justify-start' : ''}`}>
      {!isUser && (
         <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex-shrink-0"></div>
      )}
      <div className={`max-w-xl p-4 rounded-xl shadow-lg ${isUser ? 'bg-indigo-700' : 'bg-gray-800'}`}>
        <p className="text-white whitespace-pre-wrap">{message.text}</p>
        {!isUser && (
          <div className="flex items-center justify-end mt-3 space-x-3">
            <button onClick={handleCopy} className="text-gray-400 hover:text-white transition-colors"><CopyIcon className="w-4 h-4" /></button>
            <button onClick={handleSpeak} disabled={isSpeaking} className="text-gray-400 hover:text-white transition-colors disabled:opacity-50"><SpeakerIcon className="w-4 h-4" /></button>
            <button onClick={handleDownload} className="text-gray-400 hover:text-white transition-colors"><DownloadIcon className="w-4 h-4" /></button>
          </div>
        )}
      </div>
       {isUser && (
         <div className="w-10 h-10 rounded-full bg-gray-700 flex-shrink-0 flex items-center justify-center font-bold">U</div>
      )}
    </div>
  );
};

export default ChatMessage;