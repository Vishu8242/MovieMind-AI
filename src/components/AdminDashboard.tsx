import React, { useState, useEffect } from 'react';
import { 
  Shield, Users, Film, MessageSquare, Sparkles, TrendingUp, 
  Trash2, CheckCircle2, AlertTriangle, Database, Activity, Star, ScanFace 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line 
} from 'recharts';
import { AnalyticsData, User, Review, Movie } from '../types';

interface AdminDashboardProps {
  currentUser: User | null;
  allUsers: User[];
  allMovies: Movie[];
  onSwitchUser: (user: User) => void;
}

const PIE_COLORS = ['#E50914', '#9333ea', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#6366f1'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  allUsers,
  allMovies,
  onSwitchUser,
}) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'reviews'>('overview');

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => res.json())
      .then(data => {
        if (data.analytics) setAnalytics(data.analytics);
      })
      .catch(console.error);

    fetch('/api/reviews')
      .then(res => res.json())
      .then(data => {
        if (data.reviews) setReviews(data.reviews);
      })
      .catch(console.error);
  }, []);

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await fetch(`/api/reviews/${reviewId}`, { method: 'DELETE' });
      setReviews(reviews.filter(r => r.id !== reviewId));
    } catch (err) {
      console.error(err);
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-950/60 border border-red-500/40 flex items-center justify-center mx-auto text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Admin Access Restricted</h2>
        <p className="text-sm text-zinc-400">
          You must be logged in as an administrator to view platform analytics and moderation controls.
        </p>
        <button
          onClick={() => {
            const adminUser = allUsers.find(u => u.role === 'admin');
            if (adminUser) onSwitchUser(adminUser);
          }}
          className="px-6 py-2.5 rounded-xl bg-[#E50914] text-white text-xs font-bold shadow-lg hover:bg-red-700 cursor-pointer"
        >
          Switch to Admin Profile (Alex Mercer)
        </button>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Shield className="w-8 h-8 text-[#E50914]" />
              <span>MovieMind AI Management Console</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-red-950 border border-red-500/40 text-red-300 text-xs font-bold">
              ADMIN
            </span>
          </div>
          <p className="text-sm text-zinc-400 mt-1">
            Real-time telemetry, user biometric tracking, AI query inference, and content moderation
          </p>
        </div>

        {/* Database & Service Health */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs text-zinc-300">
          <Database className="w-4 h-4 text-emerald-400" />
          <span>MongoDB Atlas: <strong className="text-emerald-400">Connected</strong></span>
          <span className="text-zinc-500">•</span>
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>Gemini 3.7: <strong className="text-purple-400">Online</strong></span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-4 border-b border-white/10 text-sm font-medium">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 relative transition-colors cursor-pointer ${
            activeTab === 'overview' ? 'text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Platform Overview
          {activeTab === 'overview' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E50914]" />}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 relative transition-colors cursor-pointer ${
            activeTab === 'users' ? 'text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          User Accounts & Biometrics ({allUsers.length})
          {activeTab === 'users' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E50914]" />}
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={`pb-3 relative transition-colors cursor-pointer ${
            activeTab === 'reviews' ? 'text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Review Moderation ({reviews.length})
          {activeTab === 'reviews' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E50914]" />}
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Total Registered Users</span>
                <Users className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {analytics?.totalUsers?.toLocaleString() || '1,420'}
              </div>
              <p className="text-[11px] text-emerald-400">+12% vs last week</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Active Streaming Sessions</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {analytics?.activeUsers || 384}
              </div>
              <p className="text-[11px] text-zinc-400">Live streams currently playing</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>AI Recommendations Served</span>
                <Sparkles className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {analytics?.aiRecommendationsServed?.toLocaleString() || '18,920'}
              </div>
              <p className="text-[11px] text-purple-300">Gemini 3.7 Flash inference</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#18181e] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Movies in Catalog</span>
                <Film className="w-4 h-4 text-[#E50914]" />
              </div>
              <div className="text-3xl font-bold text-white">
                {allMovies.length}
              </div>
              <p className="text-[11px] text-zinc-400">4K & IMAX Enhanced</p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Daily Streaming Hours Chart */}
            <div className="p-6 rounded-2xl bg-[#18181e] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#E50914]" /> Daily Streaming Activity
                </h3>
                <span className="text-xs text-zinc-400">Hours Streamed</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.dailyStreams || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="streamGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E50914" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#E50914" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#666" fontSize={11} />
                    <YAxis stroke="#666" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#18181c', borderColor: '#333', borderRadius: '8px', color: '#fff' }} />
                    <Area type="monotone" dataKey="streams" stroke="#E50914" fillOpacity={1} fill="url(#streamGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Genre Market Share Donut */}
            <div className="p-6 rounded-2xl bg-[#18181e] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Film className="w-4 h-4 text-purple-400" /> Genre Distribution
                </h3>
                <span className="text-xs text-zinc-400">Viewership Share</span>
              </div>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.genreDistribution || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {(analytics?.genreDistribution || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#18181c', borderColor: '#333', borderRadius: '8px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USERS */}
      {activeTab === 'users' && (
        <div className="bg-[#18181e] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Registered Users & Biometric Profiles</h3>
            <span className="text-xs text-zinc-400">{allUsers.length} active accounts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-white/5 text-zinc-400 uppercase font-semibold border-b border-white/10">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Face ID Status</th>
                  <th className="px-6 py-3">Preferred Genres</th>
                  <th className="px-6 py-3">Watch Streak</th>
                  <th className="px-6 py-3 text-right">Quick Switch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img
                        src={u.profilePhoto}
                        alt={u.name}
                        className="w-9 h-9 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="font-bold text-white text-sm">{u.name}</div>
                        <div className="text-zinc-500 text-[11px]">{u.email}</div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'admin' ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-zinc-800 text-zinc-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {u.faceRegistered ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950 border border-emerald-800 text-emerald-300 font-medium">
                          <ScanFace className="w-3.5 h-3.5" /> Enrolled (128-D)
                        </span>
                      ) : (
                        <span className="text-zinc-500">Not Enrolled</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {u.preferredGenres.map(g => (
                          <span key={g} className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-400 text-[10px]">
                            {g}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4 font-semibold text-white">
                      {u.watchStreak} Days
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onSwitchUser(u)}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors cursor-pointer"
                      >
                        Impersonate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REVIEWS MODERATION */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Community Reviews Moderation</h3>
            <span className="text-xs text-zinc-400">{reviews.length} total reviews</span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-xl bg-[#18181e] border border-white/10 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <img
                    src={rev.userAvatar}
                    alt={rev.userName}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{rev.userName}</span>
                      <span className="text-zinc-500 text-xs">•</span>
                      <span className="text-zinc-400 text-xs">Movie ID: {rev.movieId}</span>
                      <span className="flex items-center text-amber-400 text-xs font-semibold ml-2">
                        ★ {rev.rating} / 5
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-200">{rev.review}</p>
                    <div className="text-[11px] text-zinc-500">
                      {new Date(rev.createdAt).toLocaleString()} • {rev.likes} Likes
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleDeleteReview(rev.id)}
                    className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-300 transition-colors cursor-pointer"
                    title="Delete Review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
