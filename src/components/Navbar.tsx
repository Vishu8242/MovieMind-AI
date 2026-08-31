import React, { useState, useEffect } from 'react';
import { 
  Search, Mic, Bell, User as UserIcon, LogOut, Shield, Sparkles, 
  Tv, Film, Bookmark, Heart, Smile, BarChart3, ScanFace, ChevronDown, Check, X
} from 'lucide-react';
import { User, Movie } from '../types';

interface NavbarProps {
  currentUser: User | null;
  allUsers: User[];
  onSwitchUser: (user: User) => void;
  onOpenAuth: () => void;
  onOpenFaceAuth: (mode: 'login' | 'register') => void;
  onOpenVoiceSearch: () => void;
  onOpenChat: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectMovie: (movie: Movie) => void;
  movies: Movie[];
  watchlistCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allUsers,
  onSwitchUser,
  onOpenAuth,
  onOpenFaceAuth,
  onOpenVoiceSearch,
  onOpenChat,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onSelectMovie,
  movies,
  watchlistCount,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', label: 'Home', icon: Film },
    { id: 'movies', label: 'Movies', icon: Tv },
    { id: 'recommendations', label: 'AI Recommended', icon: Sparkles, badge: 'AI' },
    { id: 'moods', label: 'Moods', icon: Smile },
    { id: 'watchlist', label: 'My List', icon: Bookmark, count: watchlistCount },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'Admin', icon: Shield, badge: 'PRO' }] : []),
  ];

  // Search suggestions
  const searchSuggestions = searchQuery.trim().length > 1
    ? movies.filter(m => 
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())) ||
        m.director.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  return (
    <header 
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-[70px] flex items-center ${
        isScrolled 
          ? 'bg-[#050505]/95 backdrop-blur-md shadow-2xl border-b border-white/10' 
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 w-full flex items-center justify-between">
        
        {/* Left Section: Brand Logo & Navigation */}
        <div className="flex items-center gap-6 sm:gap-10">
          {/* Brand Logo */}
          <button 
            id="brand-logo-btn"
            onClick={() => { setActiveTab('home'); setSearchQuery(''); }}
            className="flex items-center gap-2 text-[#E50914] font-bold text-2xl sm:text-3xl tracking-tighter cursor-pointer focus:outline-none group"
          >
            <div className="w-8 h-8 bg-[#E50914] rounded-sm flex items-center justify-center shadow-[0_0_15px_rgba(229,9,20,0.6)] group-hover:scale-105 transition-transform">
              <div className="w-4 h-4 bg-white rounded-full animate-pulse" />
            </div>
            <span className="leading-none">MOVIEMIND AI</span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.id && !searchQuery;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => {
                    setActiveTab(link.id);
                    setSearchQuery('');
                  }}
                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isActive 
                      ? 'text-white font-semibold' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#E50914]' : 'text-gray-400'}`} />
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-[#E50914] text-white tracking-wider">
                      {link.badge}
                    </span>
                  )}
                  {link.count !== undefined && link.count > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-white/20 text-zinc-200">
                      {link.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Section: Search, Face ID Pill, AI Chat, Profile */}
        <div className="flex items-center gap-3 sm:gap-5">
          
          {/* Search Box / Input Capsule */}
          <div className="relative">
            <div className="flex items-center bg-black/40 border border-white/20 rounded-full px-3.5 py-1.5 gap-2.5 transition-all">
              <Search 
                id="search-toggle-icon"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="w-4 h-4 text-gray-400 hover:text-white cursor-pointer transition-colors shrink-0" 
              />
              <input 
                id="navbar-search-input"
                type="text"
                placeholder="Search titles, mood, voice..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-500 w-24 sm:w-44 focus:w-48 transition-all"
              />
              <button
                id="voice-search-btn"
                onClick={onOpenVoiceSearch}
                title="Voice Search"
                className="text-[#E50914] hover:text-red-400 cursor-pointer transition-colors"
              >
                <Mic className="w-4 h-4" />
              </button>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-zinc-400 hover:text-white text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Search Suggestions Dropdown */}
            {searchSuggestions.length > 0 && (
              <div className="absolute top-12 left-0 right-0 sm:w-80 bg-[#0c0c0e] border border-white/15 rounded-xl shadow-2xl overflow-hidden z-50 p-2">
                <div className="text-[11px] font-semibold text-zinc-400 px-3 py-1 uppercase tracking-wider">
                  Instant Matches
                </div>
                {searchSuggestions.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectMovie(m);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 text-left transition-colors cursor-pointer"
                  >
                    <img 
                      src={m.poster} 
                      alt={m.title} 
                      className="w-10 h-14 object-cover rounded shadow"
                      referrerPolicy="no-referrer"
                    />
                    <div className="overflow-hidden">
                      <div className="text-sm font-semibold text-white truncate">{m.title}</div>
                      <div className="text-xs text-zinc-400 flex items-center gap-2">
                        <span>{m.releaseYear}</span>
                        <span>•</span>
                        <span className="text-[#E50914] font-medium">★ {m.rating}</span>
                        <span>•</span>
                        <span className="truncate">{m.genres[0]}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Face Authentication Status Pill */}
          <button
            id="face-auth-nav-btn"
            onClick={() => onOpenFaceAuth(currentUser?.faceRegistered ? 'login' : 'register')}
            title={currentUser?.faceRegistered ? 'Face ID Login Active' : 'Enroll Face Biometrics'}
            className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all cursor-pointer"
          >
            <div className={`w-2 h-2 rounded-full ${currentUser?.faceRegistered ? 'bg-green-500' : 'bg-zinc-500'}`} />
            <span className="text-[10px] font-bold uppercase tracking-wider text-white">
              {currentUser?.faceRegistered ? 'Face ID Active' : 'Setup Face ID'}
            </span>
          </button>

          {/* AI Assistant Chatbot Button */}
          <button
            id="ai-chatbot-nav-btn"
            onClick={onOpenChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#E50914] to-purple-600 hover:from-red-600 hover:to-purple-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span className="hidden md:inline">AI Chat</span>
          </button>

          {/* User Profile Avatar with border */}
          <div className="relative">
            <button
              id="profile-dropdown-btn"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-9 h-9 bg-gray-700 rounded-md overflow-hidden border border-gray-600 hover:border-white transition-all cursor-pointer flex items-center justify-center"
            >
              <img 
                src={currentUser?.profilePhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'} 
                alt={currentUser?.name || 'User Profile'}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#18181c] border border-white/15 rounded-xl shadow-2xl py-2 z-50 text-xs">
                {/* Active user header */}
                <div className="px-4 py-2 border-b border-white/10">
                  <div className="font-semibold text-white text-sm">{currentUser?.name}</div>
                  <div className="text-zinc-400 truncate">{currentUser?.email}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-zinc-300 font-medium capitalize">
                      {currentUser?.role || 'User'}
                    </span>
                    {currentUser?.faceRegistered && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] flex items-center gap-1">
                        <ScanFace className="w-2.5 h-2.5" /> Face Registered
                      </span>
                    )}
                  </div>
                </div>

                {/* Profile Switcher (Netflix style) */}
                <div className="px-3 py-2 border-b border-white/10">
                  <div className="text-[10px] uppercase font-bold text-zinc-400 px-2 pb-1.5">
                    Switch Profile
                  </div>
                  <div className="space-y-1">
                    {allUsers.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          onSwitchUser(u);
                          setIsProfileOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg transition-colors text-left cursor-pointer ${
                          currentUser?.id === u.id ? 'bg-white/10 text-white font-semibold' : 'text-zinc-300 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <img 
                            src={u.profilePhoto} 
                            alt={u.name} 
                            className="w-6 h-6 rounded object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <span className="truncate">{u.name}</span>
                        </div>
                        {currentUser?.id === u.id && <Check className="w-3.5 h-3.5 text-[#E50914]" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Profile Actions */}
                <div className="py-1">
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-zinc-300 hover:text-white hover:bg-white/5 text-left cursor-pointer"
                  >
                    <BarChart3 className="w-4 h-4 text-zinc-400" />
                    <span>My Activity & Analytics</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenFaceAuth('register');
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-zinc-300 hover:text-white hover:bg-white/5 text-left cursor-pointer"
                  >
                    <ScanFace className="w-4 h-4 text-emerald-400" />
                    <span>Manage Face Biometrics</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenAuth();
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-zinc-300 hover:text-white hover:bg-white/5 text-left cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4 text-zinc-400" />
                    <span>Sign In to Another Account</span>
                  </button>

                  <div className="border-t border-white/10 my-1" />

                  <button
                    onClick={() => {
                      onOpenAuth();
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-950/20 text-left cursor-pointer font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            id="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10"
          >
            <Film className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#141414] border-b border-white/15 px-4 py-3 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  setActiveTab(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#E50914] text-white' : 'text-zinc-300 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40 text-white">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
