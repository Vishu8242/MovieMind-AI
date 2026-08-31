import React, { useState } from 'react';
import { 
  X, Mail, Lock, User as UserIcon, ScanFace, Sparkles, 
  ArrowRight, Check, Eye, EyeOff, Shield 
} from 'lucide-react';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  onOpenFaceAuth: (mode: 'login' | 'register') => void;
  allUsers: User[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onOpenFaceAuth,
  allUsers,
}) => {
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Sci-Fi', 'Action']);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const availableGenres = ['Sci-Fi', 'Action', 'Drama', 'Thriller', 'Comedy', 'Horror', 'Animation'];

  const toggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (tab === 'signin') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (data.user) {
          onLoginSuccess(data.user);
          onClose();
        } else {
          setError(data.error || 'Invalid credentials');
        }
      } else {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            password,
            preferredGenres: selectedGenres,
          }),
        });
        const data = await res.json();
        if (data.user) {
          onLoginSuccess(data.user);
          onClose();
        } else {
          setError(data.error || 'Registration failed');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      id="auth-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-md bg-[#18181e] border border-white/15 rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 text-zinc-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Banner */}
        <div className="text-center space-y-1 mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E50914] to-purple-600 shadow-[0_0_20px_rgba(229,9,20,0.5)] mb-2">
            <span className="font-['Bebas_Neue'] text-3xl text-white">M</span>
          </div>
          <h2 className="text-2xl font-bold text-white">
            {tab === 'signin' ? 'Welcome to MovieMind AI' : 'Create Your Cinema Profile'}
          </h2>
          <p className="text-xs text-zinc-400">
            {tab === 'signin' 
              ? 'Access your personalized AI recommendations and watchlist' 
              : 'Unlock biometric authentication and tailored movie discovery'}
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 p-1 bg-black/50 border border-white/10 rounded-xl mb-6 text-xs font-semibold">
          <button
            onClick={() => { setTab('signin'); setError(null); }}
            className={`py-2 rounded-lg transition-colors cursor-pointer ${
              tab === 'signin' ? 'bg-[#E50914] text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('signup'); setError(null); }}
            className={`py-2 rounded-lg transition-colors cursor-pointer ${
              tab === 'signup' ? 'bg-[#E50914] text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Biometric Face ID Fast-Login Button */}
        <button
          onClick={() => {
            onClose();
            onOpenFaceAuth('login');
          }}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/50 text-emerald-300 font-bold text-xs shadow-lg transition-all mb-4 cursor-pointer group"
        >
          <ScanFace className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span>Quick Sign In with Face Biometrics</span>
        </button>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-white/10" />
          <span className="flex-shrink mx-4 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
            or with credentials
          </span>
          <div className="flex-grow border-t border-white/10" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'signup' && (
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">Full Name</label>
              <div className="flex items-center bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 focus-within:border-[#E50914]">
                <UserIcon className="w-4 h-4 text-zinc-500 mr-2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Christopher Nolan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-transparent border-none text-white text-xs sm:text-sm focus:outline-none w-full"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">Email Address</label>
            <div className="flex items-center bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 focus-within:border-[#E50914]">
              <Mail className="w-4 h-4 text-zinc-500 mr-2" />
              <input
                type="email"
                required
                placeholder="cinephile@moviemind.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent border-none text-white text-xs sm:text-sm focus:outline-none w-full"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">Password</label>
            <div className="flex items-center bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 focus-within:border-[#E50914]">
              <Lock className="w-4 h-4 text-zinc-500 mr-2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-transparent border-none text-white text-xs sm:text-sm focus:outline-none w-full"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Genre Selection for Sign Up */}
          {tab === 'signup' && (
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1.5">
                Select Your Favorite Cinema Genres
              </label>
              <div className="flex flex-wrap gap-1.5">
                {availableGenres.map((g) => {
                  const isSel = selectedGenres.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGenre(g)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isSel 
                          ? 'bg-[#E50914] text-white' 
                          : 'bg-white/5 text-zinc-400 hover:bg-white/10'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400 pt-1">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E50914] to-[#B20710] hover:from-[#f40612] hover:to-[#E50914] text-white font-bold text-sm shadow-xl transition-all disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? 'Authenticating...' : tab === 'signin' ? 'Sign In' : 'Complete Setup'}
          </button>
        </form>

        {/* Demo Fast Login Switcher */}
        <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
          <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
            ⚡ Quick Demo Sign In
          </div>
          <div className="grid grid-cols-2 gap-2">
            {allUsers.slice(0, 4).map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  onLoginSuccess(u);
                  onClose();
                }}
                className="flex items-center gap-2 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-left text-xs transition-colors cursor-pointer"
              >
                <img
                  src={u.profilePhoto}
                  alt={u.name}
                  className="w-6 h-6 rounded-md object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="overflow-hidden">
                  <div className="font-bold text-white truncate">{u.name}</div>
                  <div className="text-[10px] text-zinc-500 capitalize">{u.role}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
