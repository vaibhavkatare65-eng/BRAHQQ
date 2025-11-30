import React, { useState, useEffect } from 'react';
import { UserProfile, DayContent, JournalEntry } from '../types';
import { getDayContent, JOURNAL_PROMPTS, MILESTONES } from '../constants';
import { storage } from '../services/storage';
import { OmSymbol } from '../components/OmSymbol';
import { MalaTracker } from '../components/MalaTracker';
import { Button } from '../components/ui/Button';
import { 
  Home, 
  Activity, 
  BookOpen, 
  Award, 
  PenTool, 
  CheckCircle, 
  Lock, 
  Upload, 
  Shield, 
  Crown, 
  Trophy,
  LogOut
} from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  onUpdateUser: (u: UserProfile) => void;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onUpdateUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'progress' | 'journal' | 'teachings' | 'badges'>('home');
  const [dayContent, setDayContent] = useState<DayContent>(getDayContent(user.lastCompletedDay + 1));
  const [uploading, setUploading] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);
  
  // Journal State
  const [journalAnswers, setJournalAnswers] = useState<{[key: string]: string}>({});

  const currentDay = user.lastCompletedDay + 1;
  const isLocked = !user.videoSubmittedToday;

  useEffect(() => {
    const updateTimer = () => {
      if (user.videoSubmittedToday && user.lastCompletionTime) {
        const now = Date.now();
        const nextUnlock = user.lastCompletionTime + (24 * 60 * 60 * 1000);
        const diff = nextUnlock - now;

        if (diff > 0) {
          const h = Math.floor(diff / (1000 * 60 * 60));
          const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          setTimeRemaining(`${h}h ${m}m`);
        } else {
          // Unlock time reached
          setTimeRemaining(null);
          if (user.videoSubmittedToday) {
             const updated = storage.updateUser({ videoSubmittedToday: false });
             onUpdateUser(updated);
          }
        }
      } else {
        setTimeRemaining(null);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [user, onUpdateUser]);

  const handleVideoUpload = () => {
    setUploading(true);
    // Simulate upload delay
    setTimeout(() => {
      setUploading(false);
      const updated = storage.updateUser({
        videoSubmittedToday: true,
        lastCompletedDay: user.lastCompletedDay + 1,
        lastCompletionTime: Date.now()
      });
      onUpdateUser(updated);
      alert("Sacred offering accepted. Your day is now complete.");
    }, 2000);
  };

  const handleJournalSubmit = () => {
    const entry: JournalEntry = {
      day: currentDay,
      date: Date.now(),
      answers: Object.entries(journalAnswers).map(([k, v]) => ({ prompt: k, answer: v as string }))
    };
    storage.saveJournal(entry);
    alert("Journal saved successfully.");
  };

  const renderHome = () => (
    <div className="space-y-6">
      <div className="bg-brahma-dark/5 p-6 rounded-2xl border border-brahma-dark/10">
        <h2 className="text-2xl font-serif text-brahma-dark font-bold mb-2">Day {currentDay}</h2>
        <p className="text-brahma-gold font-medium uppercase tracking-wide">
          {108 - currentDay} days remaining
        </p>
      </div>

      <div className="bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-brahma-gold/20">
        <h3 className="text-lg font-bold text-brahma-dark mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-brahma-gold" />
          Daily Accountability
        </h3>
        
        {user.videoSubmittedToday ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-brahma-gold rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-brahma-bg" />
            </div>
            <h4 className="text-xl font-bold text-brahma-dark mb-2">Task Complete</h4>
            <p className="text-brahma-dark/70 mb-4">
              Next unlock in: <span className="font-mono font-bold text-brahma-gold">{timeRemaining}</span>
            </p>
            <p className="text-sm italic text-brahma-dark/60">"Consistency is the key to mastery."</p>
          </div>
        ) : (
          <>
            <div className="bg-brahma-gold/10 p-4 rounded-lg mb-4">
              <p className="text-brahma-dark font-serif italic text-center">"{dayContent.quote}"</p>
            </div>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-3">
                 <span className="bg-brahma-dark text-brahma-bg w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0">1</span>
                 <p className="text-sm">Record a 5-10 sec video stating today's vow.</p>
              </div>
              <div className="flex items-start gap-3">
                 <span className="bg-brahma-dark text-brahma-bg w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0">2</span>
                 <p className="text-sm">Speak the quote above with conviction.</p>
              </div>
              <div className="flex items-start gap-3">
                 <span className="bg-brahma-dark text-brahma-bg w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0">3</span>
                 <p className="text-sm">Upload to mark your day as complete.</p>
              </div>
            </div>

            <Button 
              onClick={handleVideoUpload} 
              disabled={uploading}
              fullWidth
              className="flex items-center justify-center gap-2"
            >
              {uploading ? 'Uploading...' : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload Accountability Video
                </>
              )}
            </Button>
            <p className="text-xs text-center text-brahma-dark/50 mt-3">
              Your video is completely private and stored locally.
            </p>
          </>
        )}
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="space-y-8 pb-20">
      <MalaTracker completedDays={user.lastCompletedDay} />
      
      <div className="space-y-4">
        <h3 className="font-serif text-xl text-brahma-dark border-b border-brahma-dark/10 pb-2">Milestone Path</h3>
        {MILESTONES.map((m) => {
          const isUnlocked = user.lastCompletedDay >= m.day;
          const Icon = m.icon === 'shield' ? Shield : m.icon === 'crown' ? Crown : m.icon === 'award' ? Award : Trophy;
          
          return (
            <div key={m.day} className={`flex items-center gap-4 p-4 rounded-xl border ${isUnlocked ? 'bg-brahma-gold/10 border-brahma-gold' : 'bg-brahma-dark/5 border-transparent opacity-60'}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isUnlocked ? 'bg-brahma-gold text-brahma-bg' : 'bg-brahma-dark/20 text-brahma-dark'}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-brahma-dark">{m.title}</h4>
                <p className="text-sm text-brahma-dark/70">{m.description}</p>
              </div>
              <div className="ml-auto font-mono text-xs font-bold bg-brahma-bg px-2 py-1 rounded text-brahma-dark">
                Day {m.day}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderJournal = () => (
    <div className="space-y-6 pb-20">
      <div className="text-center">
        <h2 className="text-2xl font-serif font-bold text-brahma-dark">Daily Reflection</h2>
        <p className="text-sm text-brahma-dark/60 mt-1">Look inward to find strength.</p>
      </div>

      {!user.videoSubmittedToday ? (
        <div className="flex flex-col items-center justify-center p-10 bg-brahma-dark/5 rounded-2xl border border-brahma-dark/10">
          <Lock className="w-12 h-12 text-brahma-dark/40 mb-4" />
          <p className="text-center text-brahma-dark/60">
            Complete your daily accountability video to unlock the journal.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {JOURNAL_PROMPTS.slice(0, 3).map((prompt, idx) => (
            <div key={idx} className="space-y-2">
              <label className="block text-sm font-medium text-brahma-dark">{prompt}</label>
              <textarea 
                className="w-full bg-white/50 border border-brahma-gold/30 rounded-lg p-3 text-brahma-dark focus:ring-2 focus:ring-brahma-gold focus:outline-none min-h-[100px]"
                placeholder="Write your thoughts here..."
                onChange={(e) => setJournalAnswers(prev => ({...prev, [prompt]: e.target.value}))}
              />
            </div>
          ))}
          <Button onClick={handleJournalSubmit} fullWidth>Save Entry</Button>
        </div>
      )}
    </div>
  );

  const renderTeachings = () => (
    <div className="space-y-6 pb-20">
       {!user.videoSubmittedToday ? (
        <div className="flex flex-col items-center justify-center p-10 bg-brahma-dark/5 rounded-2xl border border-brahma-dark/10">
          <Lock className="w-12 h-12 text-brahma-dark/40 mb-4" />
          <p className="text-center text-brahma-dark/60">
            Complete your daily accountability video to unlock sacred wisdom.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-brahma-dark text-brahma-bg p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
              <OmSymbol className="w-32 h-32" />
            </div>
            <h3 className="font-serif text-xl font-bold mb-2">{dayContent.teachingTitle}</h3>
            <p className="text-brahma-bg/80 leading-relaxed mb-4">{dayContent.teachingContent}</p>
            <div className="bg-brahma-gold/20 p-3 rounded border border-brahma-gold/30">
              <p className="text-sm font-medium text-brahma-gold">Task: {dayContent.task}</p>
            </div>
          </div>

          <div className="bg-white/60 p-6 rounded-2xl border-l-4 border-brahma-gold">
            <h4 className="text-sm uppercase tracking-widest text-brahma-dark/50 mb-2">Bhagavad Gita Wisdom</h4>
            <p className="font-serif text-lg text-brahma-dark italic mb-2">"{dayContent.gitaVerse}"</p>
            <p className="text-brahma-dark/80 text-sm">{dayContent.gitaTranslation}</p>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-brahma-bg flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center bg-brahma-bg/90 backdrop-blur-md sticky top-0 z-50 border-b border-brahma-dark/5">
        <div className="flex items-center gap-2">
          <OmSymbol className="w-8 h-8 text-brahma-dark" />
          <span className="font-serif font-bold text-brahma-dark text-lg">ब्रह्म पथ</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs font-mono bg-brahma-dark text-brahma-bg px-2 py-1 rounded">
            Day {currentDay}
          </div>
          <button onClick={onLogout} className="text-brahma-dark/60 hover:text-red-800">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'progress' && renderProgress()}
        {activeTab === 'journal' && renderJournal()}
        {activeTab === 'teachings' && renderTeachings()}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-brahma-dark text-brahma-bg pb-safe pt-2 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
        <div className="flex justify-between items-center max-w-md mx-auto h-16">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-brahma-gold' : 'text-brahma-bg/50'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-medium">Home</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('progress')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'progress' ? 'text-brahma-gold' : 'text-brahma-bg/50'}`}
          >
            <Activity className="w-6 h-6" />
            <span className="text-[10px] font-medium">Progress</span>
          </button>

          <div className="relative -top-6">
            <button 
              onClick={() => setActiveTab('home')} // Or a quick action
              className="bg-brahma-gold w-14 h-14 rounded-full flex items-center justify-center shadow-lg border-4 border-brahma-bg"
            >
              <OmSymbol className="w-8 h-8 text-brahma-bg" />
            </button>
          </div>

          <button 
            onClick={() => setActiveTab('journal')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'journal' ? 'text-brahma-gold' : 'text-brahma-bg/50'}`}
          >
            <PenTool className="w-6 h-6" />
            <span className="text-[10px] font-medium">Journal</span>
          </button>

          <button 
            onClick={() => setActiveTab('teachings')}
            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'teachings' ? 'text-brahma-gold' : 'text-brahma-bg/50'}`}
          >
            <BookOpen className="w-6 h-6" />
            <span className="text-[10px] font-medium">Wisdom</span>
          </button>
        </div>
      </nav>
    </div>
  );
};