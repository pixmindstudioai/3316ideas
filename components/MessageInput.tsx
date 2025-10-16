import React, { useState, useRef } from 'react';
import { SendIcon, PaperclipIcon } from './icons/Icons';

interface MessageInputProps {
  onSendMessage: (text: string, file?: File) => void;
  isLoading: boolean;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() || file) {
      onSendMessage(text.trim(), file);
      setText('');
      setFile(undefined);
      if(fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if(e.target.files && e.target.files.length > 0) {
          setFile(e.target.files[0]);
      }
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
            }
        }}
        placeholder="Ask for B2B video strategies or upload a file..."
        className="w-full ps-12 pe-14 py-3 bg-gray-700 text-white rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
        rows={1}
        disabled={isLoading}
      />
      {file && (
          <div className="absolute bottom-12 start-2 px-2 py-1 text-xs bg-indigo-500 rounded-full">{file.name}</div>
      )}
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
        disabled={isLoading}
      >
        <PaperclipIcon className="w-6 h-6" />
      </button>
      <button
        type="submit"
        className="absolute end-3 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 rounded-full hover:bg-indigo-500 disabled:bg-gray-600 transition-colors"
        disabled={isLoading || (!text.trim() && !file)}
      >
        <SendIcon className="w-5 h-5 text-white" />
      </button>
    </form>
  );
};

export default MessageInput;