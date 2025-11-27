import React, { useState } from 'react';
import GlassCard from './components/GlassCard';
import ProfilePanel from './components/ProfilePanel';
import NewsPanel from './components/NewsPanel';
import HistoryPanel from './components/HistoryPanel';
import { Menu, History } from 'lucide-react';
import { Conversation, Theme } from './types';
import { getUserId } from './services/dataService';

const App: React.FC = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNewsOpen, setIsNewsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>('sky');

  // Conversation State
  const [currentConversation, setCurrentConversation] = useState<Conversation>({
    id: Date.now().toString(),
    userId: getUserId(),
    title: "",
    preview: "",
    messages: [],
    updatedAt: new Date()
  });
  
  // Swipe detection states
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Minimum swipe distance
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isRightSwipe && touchStart < 100) {
        setIsNewsOpen(true);
    }
    
    if (isLeftSwipe && isNewsOpen) {
        setIsNewsOpen(false);
    }
  };

  const getThemeClasses = (theme: Theme) => {
    switch (theme) {
      case 'sky': return 'from-white via-sky-100 to-blue-200';
      case 'ocean': return 'from-slate-50 via-teal-100 to-emerald-200';
      case 'lavender': return 'from-white via-purple-100 to-indigo-200';
      case 'mint': return 'from-white via-green-50 to-teal-100';
      default: return 'from-white via-sky-100 to-blue-200';
    }
  };

  return (
    <div 
      className={`relative min-h-screen w-full bg-gradient-to-br bg-[length:400%_400%] animate-gradient-xy ${getThemeClasses(currentTheme)} overflow-hidden transition-colors duration-1000`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      
      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <button 
                onClick={() => setIsNewsOpen(true)}
                className="p-2 text-slate-500 hover:text-sky-700 hover:bg-white/40 rounded-full transition-all"
                aria-label="Open News"
            >
                <Menu className="w-7 h-7" />
            </button>
            <button
                onClick={() => setIsHistoryOpen(true)}
                className="p-2 text-slate-500 hover:text-sky-700 hover:bg-white/40 rounded-full transition-all"
                aria-label="History"
            >
                <History className="w-6 h-6" />
            </button>
        </div>

        {/* Profile Trigger */}
        <button 
            onClick={() => setIsProfileOpen(true)}
            className="group flex items-center gap-2 p-1.5 pr-4 bg-white/40 hover:bg-white/60 backdrop-blur-sm rounded-full border border-white/50 shadow-sm transition-all"
        >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white">
                <img src="https://picsum.photos/200/200" alt="Doctor Profile" className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-semibold text-slate-700 group-hover:text-sky-800 hidden sm:block">Dr. Mercer</span>
        </button>
      </header>

      {/* Main Content Centered */}
      <main className="flex flex-col items-center justify-center min-h-screen px-4 pt-16 pb-4">
        
        {/* Animated Background Elements */}
        <div className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl animate-blob opacity-40 ${currentTheme === 'lavender' ? 'bg-purple-200' : 'bg-blue-200'}`}></div>
        <div className={`absolute top-1/3 right-1/4 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000 opacity-40 ${currentTheme === 'mint' ? 'bg-emerald-200' : 'bg-sky-200'}`}></div>
        <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-white/30 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000 opacity-60"></div>

        {/* Glass Card */}
        <div className="z-10 w-full flex justify-center">
            <GlassCard 
                conversation={currentConversation}
                onUpdateConversation={setCurrentConversation}
            />
        </div>

        {/* Mobile instruction hint */}
        <div className="absolute bottom-6 text-slate-400 text-xs font-medium animate-pulse hidden md:hidden">
            Swipe right from edge for news
        </div>
      </main>

      {/* Panels */}
      <ProfilePanel 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
        currentTheme={currentTheme}
        setTheme={setCurrentTheme}
      />
      <NewsPanel isOpen={isNewsOpen} onClose={() => setIsNewsOpen(false)} />
      <HistoryPanel 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)}
        onSelectConversation={setCurrentConversation}
        currentId={currentConversation.id}
      />

    </div>
  );
};

export default App;
