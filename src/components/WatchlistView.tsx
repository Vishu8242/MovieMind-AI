import React, { useState } from 'react';
import { 
  Bookmark, Heart, Check, Play, Trash2, Star, Eye, EyeOff, 
  Sparkles, Filter, ArrowUpDown, Film 
} from 'lucide-react';
import { Movie, WatchlistItem } from '../types';

interface WatchlistViewProps {
  watchlist: WatchlistItem[];
  allMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onUpdateWatchlistStatus: (movieId: string, isWatched?: boolean, isFavorite?: boolean) => void;
  onExploreMovies: () => void;
}

export const WatchlistView: React.FC<WatchlistViewProps> = ({
  watchlist,
  allMovies,
  onSelectMovie,
  onPlayTrailer,
  onToggleWatchlist,
  onUpdateWatchlistStatus,
  onExploreMovies,
}) => {
  const [filter, setFilter] = useState<'all' | 'unwatched' | 'watched' | 'favorites'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'rating' | 'title'>('date');

  // Enrich watchlist items with movie details
  const enrichedList = watchlist
    .map((item) => {
      const movie = allMovies.find((m) => m.movieId === item.movieId || m.id === item.movieId);
      return { ...item, movie };
    })
    .filter((item) => Boolean(item.movie)) as (WatchlistItem & { movie: Movie })[];

  // Filter
  const filtered = enrichedList.filter((item) => {
    if (filter === 'watched') return item.isWatched;
    if (filter === 'unwatched') return !item.isWatched;
    if (filter === 'favorites') return item.isFavorite;
    return true;
  });

  // Sort
  filtered.sort((a, b) => {
    if (sortBy === 'rating') return b.movie.rating - a.movie.rating;
    if (sortBy === 'title') return a.movie.title.localeCompare(b.movie.title);
    return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
  });

  return (
    <div id="watchlist-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 min-h-[70vh]">
      
      {/* Page Title & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white flex items-center gap-3">
            <Bookmark className="w-8 h-8 text-[#E50914]" />
            <span>My Watchlist</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Personalized collection of saved films, favorites, and watch history
          </p>
        </div>

        {/* Filter Pills & Sorting */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-black/60 border border-white/15 rounded-xl p-1 text-xs">
            {(['all', 'unwatched', 'watched', 'favorites'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-colors cursor-pointer ${
                  filter === f ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-[#E50914]"
          >
            <option value="date">Sort: Recently Added</option>
            <option value="rating">Sort: Highest Rating</option>
            <option value="title">Sort: Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Grid of Watchlist Movies */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white/[0.02] border border-white/5 rounded-3xl p-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-zinc-400">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No Movies in this View</h3>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto">
            {filter === 'favorites' 
              ? 'Mark films with a heart to see them here!' 
              : 'Add movies to your list by clicking the + button on any movie card or asking the AI Assistant.'}
          </p>
          <button
            onClick={onExploreMovies}
            className="px-6 py-2.5 rounded-xl bg-[#E50914] hover:bg-red-700 text-white text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            <span>Discover Trending Movies</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {filtered.map(({ movie, isWatched, isFavorite, addedAt }, index) => (
            <div
              key={`${movie.id || movie.movieId}-${addedAt}-${index}`}
              className="group relative rounded-2xl overflow-hidden bg-[#18181e] border border-white/10 hover:border-[#E50914] transition-all duration-300 hover:scale-[1.02] shadow-xl flex flex-col"
            >
              {/* Poster Image */}
              <div 
                onClick={() => onSelectMovie(movie)}
                className="relative aspect-[2/3] w-full overflow-hidden cursor-pointer"
              >
                <img
                  src={movie.poster}
                  alt={movie.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-transparent to-transparent opacity-80" />

                {/* Status Badges */}
                <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                  {isWatched ? (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Watched
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-zinc-300 text-[10px] font-semibold">
                      Unwatched
                    </span>
                  )}

                  {isFavorite && (
                    <span className="p-1 rounded-full bg-red-950/90 border border-red-500/50 text-red-400">
                      <Heart className="w-3 h-3 fill-current" />
                    </span>
                  )}
                </div>

                {/* Play Button Overlay */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayTrailer(movie);
                  }}
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40"
                >
                  <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
                    <Play className="w-6 h-6 fill-current ml-1" />
                  </div>
                </button>
              </div>

              {/* Details & Controls */}
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 
                    onClick={() => onSelectMovie(movie)}
                    className="text-sm font-bold text-white truncate hover:text-[#E50914] cursor-pointer"
                  >
                    {movie.title}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-0.5">
                    <span className="text-amber-400 font-semibold flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" /> {movie.rating}
                    </span>
                    <span>{movie.releaseYear}</span>
                    <span className="truncate max-w-[70px]">{movie.genres[0]}</span>
                  </div>
                </div>

                {/* Quick Action Toolbar */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  
                  {/* Toggle Watched */}
                  <button
                    onClick={() => onUpdateWatchlistStatus(movie.movieId || movie.id, !isWatched, undefined)}
                    title={isWatched ? 'Mark as Unwatched' : 'Mark as Watched'}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                      isWatched 
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-300' 
                        : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>

                  {/* Toggle Favorite */}
                  <button
                    onClick={() => onUpdateWatchlistStatus(movie.movieId || movie.id, undefined, !isFavorite)}
                    title={isFavorite ? 'Remove Favorite' : 'Mark as Favorite'}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                      isFavorite 
                        ? 'bg-red-950 border-red-500 text-red-400' 
                        : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>

                  {/* Remove from Watchlist */}
                  <button
                    onClick={() => onToggleWatchlist(movie)}
                    title="Remove from List"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 border border-white/10 hover:border-red-500/40 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
