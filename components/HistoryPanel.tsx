import React, { useEffect, useState } from 'react';
import { X, Clock, MessageSquare, Search, ChevronRight } from 'lucide-react';
import { Conversation } from '../types';
import { getHistory, getUserId } from '../services/dataService';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectConversation: (conversation: Conversation) => void;
  currentId?: string;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, onSelectConversation, currentId }) => {
  const [history, setHistory] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  const loadHistory = async () => {
    setLoading(true);
    const data = await getHistory(getUserId());
    setHistory(data);
    setLoading(false);
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white/95 backdrop-blur-xl shadow-2xl z-50 transform transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] border-l border-white/50 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white/50">
                <div className="flex items-center gap-2 text-slate-800">
                    <Clock className="w-5 h-5 text-sky-600" />
                    <h2 className="font-bold text-lg">Case History</h2>
                </div>
                <button 
                    onClick={onClose}
                    className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">
                        <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>No past consultations found.</p>
                    </div>
                ) : (
                    history.map((conv) => (
                        <div 
                            key={conv.id}
                            onClick={() => {
                                onSelectConversation(conv);
                                onClose();
                            }}
                            className={`group cursor-pointer p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                                currentId === conv.id 
                                ? 'bg-sky-50 border-sky-200 ring-1 ring-sky-200' 
                                : 'bg-white border-slate-100 hover:border-sky-100'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-slate-800 line-clamp-1 group-hover:text-sky-700 transition-colors">
                                    {conv.title || "Untitled Case"}
                                </h3>
                                <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded-full whitespace-nowrap">
                                    {conv.updatedAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 line-clamp-2 mb-3">
                                {conv.preview}
                            </p>
                            <div className="flex items-center text-xs text-sky-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                View Case <ChevronRight className="w-3 h-3 ml-1" />
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                <button 
                    onClick={() => {
                        onSelectConversation({
                            id: Date.now().toString(),
                            userId: getUserId(),
                            title: "New Case",
                            preview: "",
                            messages: [],
                            updatedAt: new Date()
                        });
                        onClose();
                    }}
                    className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-medium shadow-lg shadow-sky-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    <MessageSquare className="w-4 h-4" />
                    Start New Case
                </button>
            </div>
        </div>
      </div>
    </>
  );
};

export default HistoryPanel;
