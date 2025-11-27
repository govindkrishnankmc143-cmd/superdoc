import React from 'react';
import { X, User, GraduationCap, Award, Link as LinkIcon, Users, Palette } from 'lucide-react';
import { DoctorProfile, Theme } from '../types';

interface ProfilePanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: Theme;
  setTheme: (theme: Theme) => void;
}

// Mock Data
const doctorData: DoctorProfile = {
  name: "Dr. Alex Mercer",
  connections: 542,
  qualifications: ["MD, Internal Medicine", "PhD, Neurology"],
  school: "Johns Hopkins University School of Medicine",
  avatarUrl: "https://picsum.photos/200/200",
};

const ProfilePanel: React.FC<ProfilePanelProps> = ({ isOpen, onClose, currentTheme, setTheme }) => {
  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-3/4 max-w-md bg-slate-50/95 backdrop-blur-xl shadow-2xl z-50 transform transition-transform duration-300 ease-out border-l border-white/50 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full relative">
            {/* Background Decor */}
            <div className={`absolute top-0 left-0 w-full h-48 bg-gradient-to-b z-0 pointer-events-none transition-colors duration-500
                ${currentTheme === 'sky' ? 'from-sky-200' : 
                  currentTheme === 'lavender' ? 'from-purple-200' :
                  currentTheme === 'mint' ? 'from-emerald-200' : 'from-teal-200'} 
                to-slate-50/0`}></div>

            {/* Close Button */}
            <button 
                onClick={onClose}
                className="absolute top-4 left-4 p-2 bg-white/50 hover:bg-white rounded-full shadow-sm z-10 transition-colors"
            >
                <X className="w-6 h-6 text-slate-600" />
            </button>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-8 pt-20 pb-8 relative z-10">
                
                {/* Connections Badge */}
                <div className="flex justify-center mb-6">
                    <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full shadow-sm border border-sky-100">
                        <Users className="w-4 h-4 text-sky-600" />
                        <span className="text-sky-900 font-semibold text-sm">{doctorData.connections} Connections</span>
                    </div>
                </div>

                {/* Avatar */}
                <div className="flex justify-center mb-6">
                    <div className="p-1 rounded-full bg-gradient-to-br from-sky-300 to-white shadow-lg">
                        <img 
                            src={doctorData.avatarUrl} 
                            alt="Profile" 
                            className="w-32 h-32 rounded-full object-cover border-4 border-white"
                        />
                    </div>
                </div>

                {/* Name */}
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-slate-800">{doctorData.name}</h2>
                    <p className="text-slate-500 font-medium mt-1">Senior Consultant</p>
                </div>

                {/* Theme Selector */}
                <div className="mb-8">
                  <div className="flex items-center gap-2 mb-3 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                    <Palette className="w-4 h-4" />
                    <span>Interface Theme</span>
                  </div>
                  <div className="flex gap-3 justify-center bg-white/60 p-4 rounded-2xl border border-white/60">
                    {[
                      { id: 'sky', color: 'bg-sky-400' },
                      { id: 'ocean', color: 'bg-teal-500' },
                      { id: 'lavender', color: 'bg-indigo-400' },
                      { id: 'mint', color: 'bg-emerald-400' }
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => setTheme(theme.id as Theme)}
                        className={`w-8 h-8 rounded-full ${theme.color} shadow-sm transition-transform hover:scale-110 ${currentTheme === theme.id ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''}`}
                        aria-label={`Select ${theme.id} theme`}
                      />
                    ))}
                  </div>
                </div>

                {/* Details Card */}
                <div className="bg-white/60 rounded-2xl p-6 shadow-sm border border-white/60 space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="p-2 bg-sky-100 rounded-lg text-sky-600">
                            <Award className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Qualifications</h4>
                            {doctorData.qualifications.map((q, i) => (
                                <p key={i} className="text-slate-700 font-medium">{q}</p>
                            ))}
                        </div>
                    </div>

                    <div className="h-px bg-slate-200/50"></div>

                    <div className="flex items-start gap-4">
                        <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                            <GraduationCap className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Alma Mater</h4>
                            <p className="text-slate-700 font-medium">{doctorData.school}</p>
                        </div>
                    </div>
                </div>

                {/* Profile Link */}
                <div className="mt-8">
                    <button className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white py-4 rounded-xl shadow-lg shadow-sky-200 transition-transform active:scale-95">
                        <User className="w-5 h-5" />
                        <span className="font-semibold">Your Profile</span>
                    </button>
                    <button className="w-full flex items-center justify-center gap-2 text-sky-600 py-4 mt-2 font-medium hover:text-sky-800 transition-colors">
                        <LinkIcon className="w-4 h-4" />
                        <span>Account Settings</span>
                    </button>
                </div>

            </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePanel;
