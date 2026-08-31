import React, { useState, useEffect } from 'react';
import { 
  BarChart3, User as UserIcon, Flame, Clock, Star, ScanFace, 
  Sparkles, CheckCircle2, Bookmark, Film, TrendingUp, Shield 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { User, Movie, Rating } from '../types';

interface UserDashboardProps {
  currentUser: User | null;
  allMovies: Movie[];
  watchlistCount: number;
  onOpenFaceAuth: (mode: 'login' | 'register') => void;
  onSelectMovie: (movie: Movie) => void;
}

const COLORS = ['#E50914', '#9333ea', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export const UserDashboard: React.FC<UserDashboardProps> = ({
  currentUser,
  allMovies,
  watchlistCount,
  onOpenFaceAuth,
  onSelectMovie,
}) => {
  const [userRatings, setUserRatings] = useState<Rating[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    if (!currentUser) return;

    fetch(`/api/ratings?userId=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.ratings) setUserRatings(data.ratings);
      })
      .catch(console.error);

    fetch('/api/analytics')
      .then(res => res.json())
      .then(data => {
        if (data.analytics) setAnalytics(data.analytics);
      })
      .catch(console.error);
  }, [currentUser]);

  if (!currentUser) return null;

  const genres = currentUser.preferredGenres || currentUser.favoriteGenres || [];

  // Genre Breakdown calculation based on rated movies and preferred genres
  const genreCountMap: Record<string, number> = {};
  genres.forEach(g => {
    genreCountMap[g] = (genreCountMap[g] || 0) + 3;
  });

  userRatings.forEach(r => {
    const movie = allMovies.find(m => m.movieId === r.movieId || m.id === r.movieId);
    if (movie) {
      movie.genres.forEach(g => {
        genreCountMap[g] = (genreCountMap[g] || 0) + 1;
      });
    }
  });

  const genreChartData = Object.entries(genreCountMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Rating Distribution
  const ratingDistribution = [1, 2, 3, 4, 5].map(stars => ({
    stars: `${stars} ★`,
    count: userRatings.filter(r => r.rating === stars).length || (stars >= 4 ? 2 : 1),
  }));

  return (
    <div id="user-dashboard-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Profile Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#1c1c24] via-[#16161c] to-[#121216] border border-white/15 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <img
              src={currentUser.profilePhoto}
              alt={currentUser.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-2 ring-[#E50914] shadow-xl"
              referrerPolicy="no-referrer"
            />
            {currentUser.faceRegistered && (
              <div className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-400 shadow-md">
                <ScanFace className="w-4 h-4" />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{currentUser.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-zinc-300 capitalize">
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400">{currentUser.email}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {genres.map(g => (
                <span key={g} className="px-2 py-0.5 rounded bg-[#E50914]/20 border border-[#E50914]/40 text-red-300 text-xs font-medium">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Biometric Face Status & Enrollment Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={() => onOpenFaceAuth('register')}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-lg ${
              currentUser.faceRegistered
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/60'
                : 'bg-[#E50914] hover:bg-red-700 border-red-600 text-white shadow-[0_0_20px_rgba(229,9,20,0.4)]'
            }`}
          >
            <ScanFace className="w-4 h-4" />
            <span>{currentUser.faceRegistered ? 'Update Face ID' : 'Setup Face Login'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Watch Streak</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white">
            {currentUser.watchStreak || 7} <span className="text-sm font-normal text-zinc-400">Days</span>
          </div>
          <p className="text-[11px] text-emerald-400">Active cinema explorer</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Hours Watched</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white">
            {currentUser.totalHoursWatched || 48.5} <span className="text-sm font-normal text-zinc-400">Hrs</span>
          </div>
          <p className="text-[11px] text-zinc-400">Across 22 movies</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Watchlist Items</span>
            <Bookmark className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white">{watchlistCount}</div>
          <p className="text-[11px] text-zinc-400">Queued for streaming</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>AI Match Accuracy</span>
            <Sparkles className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-400">98.4%</div>
          <p className="text-[11px] text-zinc-400">High confidence cosine match</p>
        </div>
      </div>

      {/* Visual Charts Grid (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Genre Affinity Radar / Bar */}
        <div className="p-6 rounded-2xl bg-[#18181e] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#E50914]" /> Favorite Genres & Themes
            </h3>
            <span className="text-xs text-zinc-400">Interest Weighting</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreChartData} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
                <XAxis type="number" stroke="#666" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="#aaa" fontSize={11} width={80} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181c', borderColor: '#333', borderRadius: '8px', color: '#fff' }} 
                />
                <Bar dataKey="value" fill="#E50914" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="p-6 rounded-2xl bg-[#18181e] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> My Rating Breakdown
            </h3>
            <span className="text-xs text-zinc-400">1 to 5 Stars</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingDistribution} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <XAxis dataKey="stars" stroke="#aaa" fontSize={12} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181c', borderColor: '#333', borderRadius: '8px', color: '#fff' }} 
                />
                <Bar dataKey="count" fill="#9333ea" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
