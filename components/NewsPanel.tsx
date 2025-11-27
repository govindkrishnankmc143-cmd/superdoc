import React, { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw, Activity, Newspaper } from 'lucide-react';
import { fetchHealthNews } from '../services/geminiService';

interface NewsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewsPanel: React.FC<NewsPanelProps> = ({ isOpen, onClose }) => {
  const [news, setNews] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && !news) {
      loadNews();
    }
  }, [isOpen]);

  const loadNews = async () => {
    setLoading(true);
    const text = await fetchHealthNews();
    setNews(text);
    setLoading(false);
  };

  return (
    <div 
      className={`fixed inset-0 z-50 bg-white transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
      <div className="h-full flex flex-col bg-slate-50">
        
        {/* Header */}
        <div className="bg-white px-6 py-5 flex items-center justify-between shadow-sm border-b border-slate-100">
            <button 
                onClick={onClose}
                className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
                <ArrowLeft className="w-6 h-6" />
                <span className="font-medium">Back to Consult</span>
            </button>
            <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-emerald-500" />
                Health Sector Updates
            </h1>
            <button 
                onClick={loadNews} 
                className={`p-2 rounded-full hover:bg-slate-100 text-slate-500 ${loading ? 'animate-spin' : ''}`}
            >
                <RefreshCw className="w-5 h-5" />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12">
            <div className="max-w-4xl mx-auto">
                
                {/* Hero Section */}
                <div className="mb-10 bg-emerald-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 transform translate-x-1/2 -translate-y-1/2"></div>
                     <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 bg-emerald-700/50 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider mb-4">
                            <Activity className="w-3 h-3" />
                            Live Feed
                        </div>
                        <h2 className="text-3xl font-bold mb-4">Latest Breakthroughs</h2>
                        <p className="text-emerald-100 max-w-xl">
                            Stay updated with real-time curated news from the global health sector, powered by AI analysis.
                        </p>
                     </div>
                </div>

                {/* News List */}
                <div className="space-y-6">
                    {loading ? (
                        <div className="space-y-4 animate-pulse">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                                    <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                                    <div className="h-4 bg-slate-200 rounded w-full mb-2"></div>
                                    <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="prose prose-slate max-w-none">
                            {/* Rendering Markdown simply for this demo */}
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                                <pre className="whitespace-pre-wrap font-sans text-slate-700 text-lg leading-relaxed">
                                    {news}
                                </pre>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>

      </div>
    </div>
  );
};

export default NewsPanel;
