import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, AlertCircle, Image as ImageIcon, X } from 'lucide-react';
import { Message, Conversation } from '../types';
import { generateMedicalResponse } from '../services/geminiService';
import { saveConversation, getUserId } from '../services/dataService';

interface GlassCardProps {
  conversation: Conversation;
  onUpdateConversation: (updated: Conversation) => void;
}

const GlassCard: React.FC<GlassCardProps> = ({ conversation, onUpdateConversation }) => {
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation.messages, selectedImage]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !selectedImage) return;

    const currentInput = input;
    const currentImage = selectedImage;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: currentInput,
      image: currentImage || undefined,
      timestamp: new Date(),
    };

    // Optimistic update
    const updatedMessages = [...conversation.messages, userMsg];
    const previewText = currentImage ? (currentInput || "Sent an image") : currentInput;
    
    let updatedConversation = {
      ...conversation,
      messages: updatedMessages,
      // If it's the first message, set the title based on it
      title: conversation.messages.length === 0 ? (previewText.slice(0, 30) + (previewText.length > 30 ? '...' : '')) : conversation.title,
      preview: previewText.slice(0, 100),
      updatedAt: new Date()
    };
    
    onUpdateConversation(updatedConversation);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      // Pass the captured image data URL to the service
      const responseText = await generateMedicalResponse(userMsg.text, userMsg.image);

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, modelMsg];
      updatedConversation = {
        ...updatedConversation,
        messages: finalMessages,
        preview: responseText.slice(0, 100), // Update preview with latest response
        updatedAt: new Date()
      };

      onUpdateConversation(updatedConversation);
      
      // Save to persistence layer
      await saveConversation(updatedConversation);
    } catch (error) {
      console.error("Failed to process message", error);
    } finally {
      setIsLoading(false);
    }
  };

  const isInitial = conversation.messages.length === 0;

  return (
    <div className="relative w-full max-w-2xl mx-auto p-1 animate-float">
      {/* Decorative background glow behind the card */}
      <div className="absolute -inset-1 bg-gradient-to-r from-sky-400 to-blue-300 rounded-3xl blur opacity-20 animate-pulse"></div>
      
      <div className="relative flex flex-col h-[70vh] w-full bg-white/40 backdrop-blur-xl border border-white/60 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] overflow-hidden transition-all duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/30 bg-white/20">
          <div className="flex items-center gap-2 text-slate-700">
            <Sparkles className="w-5 h-5 text-sky-600" />
            <div>
              <span className="font-semibold tracking-wide block leading-none">Clinical Assistant</span>
              <span className="text-[10px] text-slate-500 font-medium opacity-80">{conversation.title || 'New Case Discussion'}</span>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 glass-scroll"
        >
          {isInitial ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-80">
              <div className="w-16 h-16 bg-gradient-to-tr from-sky-200 to-white rounded-full flex items-center justify-center shadow-inner">
                <Sparkles className="w-8 h-8 text-sky-600" />
              </div>
              <h2 className="text-2xl font-light text-slate-800">Hi doctor, let's discuss the case.</h2>
              <p className="text-slate-500 max-w-xs">Enter patient symptoms, history, or upload an image (ECG, X-Ray) to receive an AI analysis.</p>
            </div>
          ) : (
            conversation.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl shadow-sm overflow-hidden ${
                    msg.role === 'user'
                      ? 'bg-sky-600 text-white rounded-br-sm'
                      : 'bg-white/70 text-slate-800 border border-white/50 rounded-bl-sm'
                  }`}
                >
                  {/* Image Display */}
                  {msg.image && (
                    <div className="w-full">
                      <img 
                        src={msg.image} 
                        alt="Uploaded medical context" 
                        className="w-full h-auto max-h-64 object-cover"
                      />
                    </div>
                  )}
                  
                  {/* Text Content */}
                  {(msg.text || !msg.image) && (
                    <div className="px-5 py-3 text-sm leading-relaxed">
                       {/* Basic markdown-like rendering for line breaks */}
                      {msg.text.split('\n').map((line, i) => (
                        <p key={i} className="mb-1 last:mb-0">{line}</p>
                      ))}
                      <div className={`text-[10px] mt-2 ${msg.role === 'user' ? 'text-sky-200' : 'text-slate-400'}`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start w-full">
              <div className="bg-white/70 px-4 py-3 rounded-2xl rounded-bl-sm border border-white/50 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                <span className="text-sm text-slate-500">Analyzing case data...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/30 border-t border-white/30">
          
          {/* Image Preview */}
          {selectedImage && (
            <div className="mb-3 relative inline-block">
              <img 
                src={selectedImage} 
                alt="Preview" 
                className="h-20 w-20 object-cover rounded-lg border-2 border-white shadow-sm"
              />
              <button 
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-slate-500 text-white rounded-full p-1 hover:bg-slate-700 shadow-md"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 bg-white/60 hover:bg-white/80 text-slate-600 rounded-full border border-white/50 shadow-sm transition-all"
              title="Upload Image"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="hidden"
            />
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={selectedImage ? "Add details about this image..." : "Type case details here..."}
              className="w-full bg-white/60 border border-white/50 text-slate-800 placeholder-slate-400 rounded-full py-4 pl-6 pr-12 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:bg-white/80 transition-all shadow-inner"
            />
            <button
              type="submit"
              disabled={(!input.trim() && !selectedImage) || isLoading}
              className="absolute right-2 p-2 bg-sky-600 hover:bg-sky-700 text-white rounded-full shadow-md transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GlassCard;