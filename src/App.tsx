import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { MovieRow } from './components/MovieRow';
import { MovieModal } from './components/MovieModal';
import { FaceAuthModal } from './components/FaceAuthModal';
import { AIChatbot } from './components/AIChatbot';
import { MoodRecommender } from './components/MoodRecommender';
import { VoiceSearchModal } from './components/VoiceSearchModal';
import { WatchlistView } from './components/WatchlistView';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { TrailerPlayerModal } from './components/TrailerPlayerModal';
import { Movie, User, WatchlistItem } from './types';
import { 
  Sparkles, Film, Star, Filter, Search, Shield, 
  MessageSquare, Compass, RefreshCw, Bookmark, Heart 
} from 'lucide-react';

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGenreFilter, setSelectedGenreFilter] = useState<string>('All');
  
  // Modals
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [isFaceAuthOpen, setIsFaceAuthOpen] = useState(false);
  const [faceAuthMode, setFaceAuthMode] = useState<'login' | 'register'>('login');
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch initial data from server
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [moviesRes, usersRes] = await Promise.all([
          fetch('/api/movies').catch(() => null),
          fetch('/api/users').catch(() => null),
        ]);

        if (moviesRes && moviesRes.ok) {
          const contentType = moviesRes.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const moviesData = await moviesRes.json();
            if (moviesData?.movies && moviesData.movies.length > 0) {
              setMovies(moviesData.movies);
            }
          }
        }

        if (usersRes && usersRes.ok) {
          const contentType = usersRes.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const usersData = await usersRes.json();
            if (usersData?.users && usersData.users.length > 0) {
              setAllUsers(usersData.users);
              setCurrentUser(usersData.users[0]);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching initial data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch recommendations and watchlist when currentUser changes
  useEffect(() => {
    if (!currentUser) return;

    // Recommendations
    fetch(`/api/recommendations?userId=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.recommendations) setRecommendations(data.recommendations);
      })
      .catch(console.error);

    // Watchlist
    fetch(`/api/watchlist?userId=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.watchlist) setWatchlist(data.watchlist);
      })
      .catch(console.error);
  }, [currentUser]);

  // Watchlist Helpers
  const isInWatchlist = (movieId: string) => {
    return watchlist.some(item => item.movieId === movieId);
  };

  const handleToggleWatchlist = async (movie: Movie) => {
    const mId = movie.movieId || movie.id;
    const existing = isInWatchlist(mId);

    if (existing) {
      // Remove
      try {
        await fetch(`/api/watchlist/${mId}?userId=${currentUser?.id || 'usr-1'}`, {
          method: 'DELETE',
        });
        setWatchlist(prev => prev.filter(item => item.movieId !== mId));
      } catch (err) {
        console.error(err);
      }
    } else {
      // Add
      try {
        const res = await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser?.id || 'usr-1',
            movieId: mId,
          }),
        });
        const data = await res.json();
        if (data.item) {
          setWatchlist(prev => [data.item, ...prev]);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleUpdateWatchlistStatus = async (movieId: string, isWatched?: boolean, isFavorite?: boolean) => {
    try {
      const res = await fetch(`/api/watchlist/${movieId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || 'usr-1',
          isWatched,
          isFavorite,
        }),
      });
      const data = await res.json();
      if (data.item) {
        setWatchlist(prev => prev.map(i => i.movieId === movieId ? data.item : i));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Movie Filter categories
  const trendingMovies = movies.filter(m => m.isTrending);
  const topRatedMovies = [...movies].sort((a, b) => b.rating - a.rating).slice(0, 10);
  const sciFiMovies = movies.filter(m => m.genres.includes('Sci-Fi'));
  const actionMovies = movies.filter(m => m.genres.includes('Action'));
  const dramaMovies = movies.filter(m => m.genres.includes('Drama'));
  const thrillerMovies = movies.filter(m => m.genres.includes('Thriller'));
  const actionAndThrillerMovies = Array.from(
    new Map([...actionMovies, ...thrillerMovies].map(m => [m.id || m.movieId, m])).values()
  );

  // Filtered movies for search query or Movie Catalog page
  const searchFilteredMovies = movies.filter(m => {
    const matchesSearch = !searchQuery.trim() || 
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.director.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.cast.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesGenre = selectedGenreFilter === 'All' || m.genres.includes(selectedGenreFilter);
    return matchesSearch && matchesGenre;
  });

  const allGenresList = ['All', 'Sci-Fi', 'Action', 'Drama', 'Thriller', 'Animation', 'Comedy', 'Horror', 'Adventure'];

  return (
    <div className="min-h-screen bg-[#141414] text-white font-sans selection:bg-[#E50914] selection:text-white flex flex-col justify-between">
      
      {/* Navigation Header */}
      <Navbar
        currentUser={currentUser}
        allUsers={allUsers}
        onSwitchUser={(u) => setCurrentUser(u)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenFaceAuth={(mode) => {
          setFaceAuthMode(mode);
          setIsFaceAuthOpen(true);
        }}
        onOpenVoiceSearch={() => setIsVoiceSearchOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectMovie={(m) => setSelectedMovie(m)}
        movies={movies}
        watchlistCount={watchlist.length}
      />

      {/* Main Content Body */}
      <main className="flex-1 pb-20">
        
        {/* VIEW 1: SEARCH ACTIVE */}
        {searchQuery ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                  <Search className="w-6 h-6 text-[#E50914]" />
                  <span>Search Results for "{searchQuery}"</span>
                </h1>
                <p className="text-xs text-zinc-400 mt-1">Found {searchFilteredMovies.length} matching titles</p>
              </div>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg bg-white/10"
              >
                Clear Search
              </button>
            </div>

            {searchFilteredMovies.length === 0 ? (
              <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-white/5 space-y-3">
                <p className="text-zinc-400 text-sm">No exact movie matches found.</p>
                <button
                  onClick={() => setIsChatOpen(true)}
                  className="px-5 py-2 rounded-xl bg-[#E50914] text-xs font-bold hover:bg-red-700 cursor-pointer inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Ask AI to find similar movies
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {searchFilteredMovies.map(movie => (
                  <div
                    key={movie.id}
                    onClick={() => setSelectedMovie(movie)}
                    className="group relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 hover:border-[#E50914] cursor-pointer hover:scale-[1.03] transition-all"
                  >
                    <div className="aspect-[2/3] relative">
                      <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="text-xs font-bold text-white truncate">{movie.title}</div>
                        <div className="text-[10px] text-zinc-300 flex justify-between mt-0.5">
                          <span className="text-amber-400">★ {movie.rating}</span>
                          <span>{movie.releaseYear}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'home' ? (
          
          /* VIEW 2: HOME PAGE (NETFLIX STYLE) */
          <div>
            {/* Hero Cinematic Showcase */}
            <HeroBanner
              movies={movies}
              onSelectMovie={(m) => setSelectedMovie(m)}
              onPlayTrailer={(m) => setTrailerMovie(m)}
              onToggleWatchlist={handleToggleWatchlist}
              isInWatchlist={isInWatchlist}
              onOpenChat={() => setIsChatOpen(true)}
            />

            {/* Content Rows */}
            <div className="space-y-6 sm:space-y-8 -mt-16 sm:-mt-24 relative z-20">
              
              {/* Row 1: Top 10 in the World Today */}
              <MovieRow
                id="row-top-10"
                title="Top 10 Movies Today"
                subtitle="Most-streamed blockbuster cinema right now"
                movies={topRatedMovies}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
                isTopTen={true}
                badge="TOP 10"
              />

              {/* Row 2: AI Recommended For You */}
              <MovieRow
                id="row-ai-picks"
                title={`Curated For ${currentUser?.name || 'You'}`}
                subtitle="High-dimensional cosine match based on your ratings & genre affinity"
                movies={recommendations.length > 0 ? recommendations : movies.slice(0, 8)}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
                badge="AI MATCH"
              />

              {/* Row 3: Trending Now */}
              <MovieRow
                id="row-trending"
                title="Trending Cinema"
                subtitle="Popular titles gaining rapid momentum worldwide"
                movies={trendingMovies}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
              />

              {/* Row 4: Mind-Bending Sci-Fi */}
              <MovieRow
                id="row-scifi"
                title="Mind-Bending & Sci-Fi Universes"
                subtitle="Cosmic journeys, artificial intelligence, and parallel dimensions"
                movies={sciFiMovies}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
              />

              {/* Integrated Mood Recommender Segment */}
              <MoodRecommender
                movies={movies}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
              />

              {/* Row 5: High-Octane Action & Thrillers */}
              <MovieRow
                id="row-action"
                title="Adrenaline Action & Edge-of-Seat Thrillers"
                subtitle="Explosive stunts, relentless chases, and high stakes"
                movies={actionAndThrillerMovies}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
              />

              {/* Row 6: Critically Acclaimed Drama */}
              <MovieRow
                id="row-drama"
                title="Critically Acclaimed Drama"
                subtitle="Masterpiece performances and unforgettable human stories"
                movies={dramaMovies}
                onSelectMovie={(m) => setSelectedMovie(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
              />
            </div>
          </div>
        ) : activeTab === 'movies' ? (
          
          /* VIEW 3: FULL MOVIES CATALOG */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                  <Film className="w-8 h-8 text-[#E50914]" />
                  <span>Browse Movie Library</span>
                </h1>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Discover 4K Ultra HD and IMAX Enhanced cinema across all genres
                </p>
              </div>

              {/* Genre Filter Pills */}
              <div className="flex flex-wrap gap-1.5">
                {allGenresList.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGenreFilter(g)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      selectedGenreFilter === g 
                        ? 'bg-[#E50914] text-white shadow-md' 
                        : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {searchFilteredMovies.map((movie, index) => (
                <div
                  key={`catalog-${movie.id || movie.movieId}-${index}`}
                  onClick={() => setSelectedMovie(movie)}
                  className="group relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 hover:border-[#E50914] cursor-pointer hover:scale-[1.03] transition-all shadow-lg"
                >
                  <div className="aspect-[2/3] relative">
                    <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                    <div className="absolute top-2 right-2">
                      <span className="px-1.5 py-0.5 rounded bg-black/70 text-amber-400 text-[10px] font-bold">
                        ★ {movie.rating}
                      </span>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="text-xs font-bold text-white truncate">{movie.title}</div>
                      <div className="text-[10px] text-zinc-400 flex justify-between mt-0.5">
                        <span>{movie.releaseYear}</span>
                        <span>{movie.quality === '4K Ultra HD' ? '4K' : 'HD'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'recommendations' ? (
          
          /* VIEW 4: AI RECOMMENDATIONS DEDICATED HUB */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 space-y-8">
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-red-950/40 via-purple-950/30 to-black border border-red-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/40 border border-purple-500/40 text-purple-200 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Gemini Hybrid Neural Recommender</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white">
                  Personalized AI Cinema Matches
                </h1>
                <p className="text-xs sm:text-sm text-zinc-300 max-w-xl">
                  Calibrated specifically for {currentUser?.name || 'you'}. We synthesize your watch history, 5-star ratings, thematic preferences, and director signatures.
                </p>
              </div>

              <button
                onClick={() => setIsChatOpen(true)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E50914] to-purple-600 hover:from-[#f40612] hover:to-purple-500 text-white text-xs font-bold shadow-xl transition-all cursor-pointer inline-flex items-center gap-2 shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Deep Chat Discovery</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(recommendations.length > 0 ? recommendations : movies.slice(0, 6)).map((movie, index) => {
                const inList = isInWatchlist(movie.movieId || movie.id);
                return (
                  <div
                    key={`rec-${movie.id || movie.movieId}-${index}`}
                    className="p-4 rounded-2xl bg-[#18181e] border border-white/10 hover:border-[#E50914] transition-all flex gap-4 group"
                  >
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      onClick={() => setSelectedMovie(movie)}
                      className="w-24 h-36 object-cover rounded-xl shrink-0 cursor-pointer group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 flex flex-col justify-between overflow-hidden">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> {movie.matchScore || 98}% Match
                          </span>
                          <span className="text-amber-400 text-xs font-bold">★ {movie.rating}</span>
                        </div>
                        <h3 
                          onClick={() => setSelectedMovie(movie)}
                          className="text-sm font-bold text-white truncate hover:text-[#E50914] cursor-pointer"
                        >
                          {movie.title}
                        </h3>
                        <p className="text-[11px] text-zinc-400 line-clamp-2">
                          {movie.overview}
                        </p>
                        {movie.aiReason && (
                          <p className="text-[10px] text-purple-300 italic line-clamp-1 mt-1">
                            💡 "{movie.aiReason}"
                          </p>
                        )}
                      </div>

                      <div className="pt-2 flex items-center gap-2">
                        <button
                          onClick={() => setTrailerMovie(movie)}
                          className="px-3 py-1 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold transition-all cursor-pointer"
                        >
                          Trailer
                        </button>
                        <button
                          onClick={() => handleToggleWatchlist(movie)}
                          className={`px-3 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                            inList ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-white/5 border-white/10 text-white'
                          }`}
                        >
                          {inList ? '✓ Saved' : '+ Watchlist'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'moods' ? (
          
          /* VIEW 5: MOOD RECOMMENDER */
          <div className="pt-24">
            <MoodRecommender
              movies={movies}
              onSelectMovie={(m) => setSelectedMovie(m)}
              onPlayTrailer={(m) => setTrailerMovie(m)}
              onToggleWatchlist={handleToggleWatchlist}
              isInWatchlist={isInWatchlist}
            />
          </div>
        ) : activeTab === 'watchlist' ? (
          
          /* VIEW 6: WATCHLIST ("MY LIST") */
          <div className="pt-24">
            <WatchlistView
              watchlist={watchlist}
              allMovies={movies}
              onSelectMovie={(m) => setSelectedMovie(m)}
              onPlayTrailer={(m) => setTrailerMovie(m)}
              onToggleWatchlist={handleToggleWatchlist}
              onUpdateWatchlistStatus={handleUpdateWatchlistStatus}
              onExploreMovies={() => setActiveTab('home')}
            />
          </div>
        ) : activeTab === 'dashboard' ? (
          
          /* VIEW 7: USER ANALYTICS DASHBOARD */
          <div className="pt-24">
            <UserDashboard
              currentUser={currentUser}
              allMovies={movies}
              watchlistCount={watchlist.length}
              onOpenFaceAuth={(mode) => {
                setFaceAuthMode(mode);
                setIsFaceAuthOpen(true);
              }}
              onSelectMovie={(m) => setSelectedMovie(m)}
            />
          </div>
        ) : activeTab === 'admin' ? (
          
          /* VIEW 8: ADMIN PLATFORM CONSOLE */
          <div className="pt-24">
            <AdminDashboard
              currentUser={currentUser}
              allUsers={allUsers}
              allMovies={movies}
              onSwitchUser={(u) => setCurrentUser(u)}
            />
          </div>
        ) : null}
      </main>

      {/* Floating Action Button for AI Chatbot */}
      <button
        id="floating-ai-chat-btn"
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#E50914] to-purple-600 hover:from-[#f40612] hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_25px_rgba(229,9,20,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" style={{ animationDuration: '4s' }} />
        <span>MovieMind AI</span>
      </button>

      {/* Footer */}
      <footer className="bg-[#0c0c0e] border-t border-white/10 py-10 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-['Bebas_Neue'] text-xl text-white tracking-wider">MOVIEMIND AI</span>
            <span className="text-zinc-600">•</span>
            <span>Netflix-Inspired AI Recommendation System</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Powered by Gemini 3.7 Flash & MongoDB Atlas</span>
            <span>Biometric Face Auth (128-D)</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Full Movie Details & Reviews Modal */}
      <MovieModal
        movie={selectedMovie}
        currentUser={currentUser}
        onClose={() => setSelectedMovie(null)}
        onPlayTrailer={(m) => {
          setSelectedMovie(null);
          setTrailerMovie(m);
        }}
        onToggleWatchlist={handleToggleWatchlist}
        isInWatchlist={isInWatchlist}
        onSelectMovie={(m) => setSelectedMovie(m)}
        allMovies={movies}
      />

      {/* 2. Fullscreen Trailer Theater Modal */}
      <TrailerPlayerModal
        movie={trailerMovie}
        onClose={() => setTrailerMovie(null)}
      />

      {/* 3. Real-Time Biometric Face ID Modal */}
      <FaceAuthModal
        isOpen={isFaceAuthOpen}
        onClose={() => setIsFaceAuthOpen(false)}
        mode={faceAuthMode}
        currentUser={currentUser}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
      />

      {/* 4. Voice Search Modal */}
      <VoiceSearchModal
        isOpen={isVoiceSearchOpen}
        onClose={() => setIsVoiceSearchOpen(false)}
        onSearch={(query) => {
          setSearchQuery(query);
          setActiveTab('home');
        }}
      />

      {/* 5. AI Assistant Chatbot Drawer */}
      <AIChatbot
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentUser={currentUser}
        allMovies={movies}
        onSelectMovie={(m) => {
          setIsChatOpen(false);
          setSelectedMovie(m);
        }}
        onPlayTrailer={(m) => {
          setIsChatOpen(false);
          setTrailerMovie(m);
        }}
        onToggleWatchlist={handleToggleWatchlist}
        isInWatchlist={isInWatchlist}
      />

      {/* 6. Standard & Fast Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
        onOpenFaceAuth={(mode) => {
          setFaceAuthMode(mode);
          setIsFaceAuthOpen(true);
        }}
        allUsers={allUsers}
      />
    </div>
  );
}
