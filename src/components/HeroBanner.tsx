import React, { useState, useEffect } from 'react';
import { Play, Plus, Check, Info, Sparkles, Volume2, VolumeX, ChevronRight, ChevronLeft, Star } from 'lucide-react';
import { Movie } from '../types';

interface HeroBannerProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (movieId: string) => boolean;
  onOpenChat?: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  movies,
  onSelectMovie,
  onPlayTrailer,
  onToggleWatchlist,
  isInWatchlist,
  onOpenChat,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  const featuredMovies = movies.filter(m => m.isTrending || m.isTopRated).slice(0, 5);
  const currentMovie = featuredMovies[currentIndex] || movies[0];

  // Auto-advance banner every 9 seconds
  useEffect(() => {
    if (featuredMovies.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  if (!currentMovie) return null;

  const inList = isInWatchlist(currentMovie.movieId || currentMovie.id);

  return (
    <div 
      id="hero-banner"
      className="relative h-[560px] sm:h-[620px] w-full flex-shrink-0 select-none overflow-hidden"
    >
      {/* Background Image with Deep Cinema Vignettes & Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent z-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent z-10" />
      <img
        src={currentMovie.backdrop || currentMovie.poster}
        alt={currentMovie.title}
        className="w-full h-full object-cover opacity-60 transition-all duration-1000"
        referrerPolicy="no-referrer"
      />

      {/* Content Layer */}
      <div className="absolute top-28 sm:top-36 left-6 sm:left-12 z-20 max-w-xl pr-4">
        
        {/* Top Badges */}
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <span className="bg-white/10 text-[#E50914] text-[10px] font-black px-2 py-0.5 rounded border border-[#E50914]/30 uppercase tracking-wide">
            AI PREDICTION: {currentMovie.matchScore || 98}% MATCH
          </span>
          <span className="text-gray-400 text-xs tracking-widest uppercase">
            {currentMovie.genres.slice(0, 3).join(' • ')}
          </span>
        </div>

        {/* Cinematic Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black italic tracking-tighter mb-4 text-white leading-[0.9] shadow-black drop-shadow-2xl">
          {currentMovie.title}
        </h1>

        {/* Overview Description */}
        <p className="text-sm text-gray-300 leading-relaxed mb-6 sm:mb-8 pr-6 sm:pr-12 line-clamp-3">
          {currentMovie.overview}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            id="hero-play-trailer-btn"
            onClick={() => onPlayTrailer(currentMovie)}
            className="bg-white text-black px-6 sm:px-8 py-3 rounded font-bold flex items-center gap-2 hover:bg-gray-200 transition-all cursor-pointer text-sm sm:text-base shadow-lg"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Play</span>
          </button>
          
          <button
            id="hero-watchlist-btn"
            onClick={() => onToggleWatchlist(currentMovie)}
            className="bg-gray-500/40 backdrop-blur-md text-white px-6 sm:px-8 py-3 rounded font-bold flex items-center gap-2 hover:bg-gray-500/60 transition-all cursor-pointer text-sm sm:text-base border border-white/10"
          >
            {inList ? <Check className="w-5 h-5 text-emerald-400" /> : <Plus className="w-5 h-5" />}
            <span>{inList ? 'In Watchlist' : 'My List'}</span>
          </button>

          <button
            id="hero-more-info-btn"
            onClick={() => onSelectMovie(currentMovie)}
            className="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded flex items-center justify-center hover:bg-white/20 group transition-all cursor-pointer shrink-0"
            title="More Info"
          >
            <Info className="w-6 h-6 text-[#E50914] group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>

      {/* Floating AI Assistant Box (Design Theme) */}
      <div className="absolute bottom-8 right-6 sm:right-12 z-20 hidden md:block">
        <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-2xl w-[280px] shadow-2xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E50914] to-purple-600 flex items-center justify-center shadow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[#E50914] font-bold uppercase">MovieMind AI Assistant</span>
              <span className="text-xs text-white font-medium">How can I help you find a film?</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={onOpenChat}
              className="text-[10px] bg-white/5 border border-white/10 rounded-full px-3 py-1 hover:bg-white/10 transition-colors text-zinc-300 hover:text-white cursor-pointer"
            >
              Recommend Scifi
            </button>
            <button 
              onClick={onOpenChat}
              className="text-[10px] bg-white/5 border border-white/10 rounded-full px-3 py-1 hover:bg-white/10 transition-colors text-zinc-300 hover:text-white cursor-pointer"
            >
              I'm feeling Sad
            </button>
            <button 
              onClick={onOpenChat}
              className="text-[10px] bg-white/5 border border-white/10 rounded-full px-3 py-1 hover:bg-white/10 transition-colors text-zinc-300 hover:text-white cursor-pointer"
            >
              Top Ratings 2026
            </button>
          </div>
        </div>
      </div>

      {/* Pagination indicators bottom left */}
      <div className="absolute left-6 sm:left-12 bottom-6 z-20 flex items-center gap-1.5">
        {featuredMovies.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1 rounded-full transition-all cursor-pointer ${
              currentIndex === idx ? 'w-6 bg-[#E50914]' : 'w-2 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
