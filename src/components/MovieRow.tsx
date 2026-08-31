import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Plus, Check, Star, Info, Sparkles, Heart } from 'lucide-react';
import { Movie } from '../types';

interface MovieRowProps {
  id: string;
  title: string;
  subtitle?: string;
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (movieId: string) => boolean;
  isTopTen?: boolean;
  badge?: string;
}

export const MovieRow: React.FC<MovieRowProps> = ({
  id,
  title,
  subtitle,
  movies,
  onSelectMovie,
  onPlayTrailer,
  onToggleWatchlist,
  isInWatchlist,
  isTopTen = false,
  badge,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [hoveredMovieId, setHoveredMovieId] = useState<string | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <section id={id} className="relative py-4 group select-none">
      
      {/* Row Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-3 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>{title}</span>
              {badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E50914] text-white tracking-wider uppercase">
                  {badge}
                </span>
              )}
            </h2>
          </div>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Horizontal Carousel Container */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Left Scroll Arrow */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-30 w-10 h-3/4 max-h-56 bg-black/70 hover:bg-[#E50914]/80 text-white flex items-center justify-center rounded-r-lg opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm cursor-pointer"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Scrollable Movie Cards Rail */}
        <div
          ref={rowRef}
          className="flex items-center gap-3 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth py-4 px-1"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {movies.map((movie, index) => {
            const inList = isInWatchlist(movie.movieId || movie.id);
            const isHovered = hoveredMovieId === movie.id;

            return (
              <div
                key={`${id || 'row'}-${movie.id || movie.movieId || 'item'}-${index}`}
                onMouseEnter={() => setHoveredMovieId(movie.id)}
                onMouseLeave={() => setHoveredMovieId(null)}
                className={`relative flex-shrink-0 transition-all duration-300 cursor-pointer ${
                  isTopTen ? 'w-56 sm:w-64 flex items-center' : 'w-40 sm:w-48 md:w-56'
                }`}
              >
                {/* Optional Giant Number for Top 10 */}
                {isTopTen && (
                  <div className="font-['Bebas_Neue'] text-7xl sm:text-8xl md:text-9xl font-black text-stroke select-none -mr-4 z-10 drop-shadow-[0_4px_10px_rgba(229,9,20,0.4)]"
                       style={{ WebkitTextStroke: '3px #555', color: '#050505' }}>
                    {index + 1}
                  </div>
                )}

                {/* Poster Card */}
                <div 
                  onClick={() => onSelectMovie(movie)}
                  className="relative w-full aspect-[2/3] rounded-md overflow-hidden bg-gray-800 border border-white/5 hover:border-white/20 shadow-lg hover:shadow-2xl hover:scale-[1.03] transition-all duration-300 group/card"
                >
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover/card:scale-110 transition-transform duration-500 opacity-85 group-hover/card:opacity-100"
                    referrerPolicy="no-referrer"
                  />

                  {/* Hover Center Overlay Badge */}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity">
                    <span className="text-[10px] font-bold uppercase bg-[#E50914] text-white px-2 py-0.5 rounded shadow">
                      AI Top Pick
                    </span>
                  </div>

                  {/* Gradient bottom overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent opacity-85 group-hover/card:opacity-95 transition-opacity" />

                  {/* Match Score Badge & Quality */}
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                    <span className="px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-md border border-white/10 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      {movie.matchScore || 96}%
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-bold text-zinc-300 uppercase">
                      {movie.quality === '4K Ultra HD' ? '4K' : movie.quality === 'IMAX Enhanced' ? 'IMAX' : 'HD'}
                    </span>
                  </div>

                  {/* Card Bottom Details & Quick Actions */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 space-y-1">
                    <h3 className="text-white text-xs sm:text-sm font-bold truncate drop-shadow-md">
                      {movie.title}
                    </h3>

                    <div className="flex items-center justify-between text-[11px] text-zinc-300">
                      <span className="flex items-center gap-1 text-amber-400 font-semibold">
                        <Star className="w-3 h-3 fill-current" />
                        {movie.rating}
                      </span>
                      <span>{movie.releaseYear}</span>
                      <span className="truncate max-w-[70px] text-zinc-400">{movie.genres[0]}</span>
                    </div>

                    {/* AI Reason Preview on Card */}
                    {movie.aiReason && (
                      <p className="text-[10px] text-zinc-300 line-clamp-1 italic text-emerald-200/90 pt-0.5">
                        "{movie.aiReason}"
                      </p>
                    )}

                    {/* Hover Quick Action Buttons Bar */}
                    <div className="pt-1 flex items-center gap-1.5 opacity-90 sm:opacity-0 group-hover/card:opacity-100 transition-opacity">
                      {/* Play Trailer */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayTrailer(movie);
                        }}
                        title="Play Trailer"
                        className="w-7 h-7 rounded-full bg-white hover:bg-zinc-200 text-black flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </button>

                      {/* Watchlist Toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(movie);
                        }}
                        title={inList ? 'Remove from Watchlist' : 'Add to Watchlist'}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all hover:scale-110 cursor-pointer ${
                          inList 
                            ? 'bg-emerald-900/80 border-emerald-400 text-emerald-300' 
                            : 'bg-black/60 border-white/40 text-white hover:border-white'
                        }`}
                      >
                        {inList ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </button>

                      {/* Movie Info */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectMovie(movie);
                        }}
                        title="Full Details"
                        className="w-7 h-7 rounded-full bg-black/60 hover:bg-white/20 border border-white/30 text-white flex items-center justify-center transition-all hover:scale-110 ml-auto cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-30 w-10 h-3/4 max-h-56 bg-black/70 hover:bg-[#E50914]/80 text-white flex items-center justify-center rounded-l-lg opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm cursor-pointer"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </section>
  );
};
