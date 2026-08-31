import React, { useState } from 'react';
import { 
  Smile, Frown, Heart, Flame, Zap, Wind, Compass, Sparkles, 
  Play, Plus, Check, Star, Info 
} from 'lucide-react';
import { Movie, MoodType } from '../types';

interface MoodRecommenderProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (movieId: string) => boolean;
}

interface MoodConfig {
  type: MoodType;
  label: string;
  emoji: string;
  tagline: string;
  gradient: string;
  border: string;
  icon: any;
}

const MOODS: MoodConfig[] = [
  {
    type: 'Mind-Bending',
    label: 'Mind-Bending',
    emoji: '🌀',
    tagline: 'Complex realities, plot twists, cosmic questions',
    gradient: 'from-purple-900/60 via-indigo-900/40 to-black',
    border: 'border-purple-500/40 hover:border-purple-400',
    icon: Compass,
  },
  {
    type: 'Adrenaline',
    label: 'Adrenaline',
    emoji: '🏎️',
    tagline: 'High-octane stunts, heart-pounding action',
    gradient: 'from-red-950/70 via-orange-950/40 to-black',
    border: 'border-red-500/40 hover:border-red-400',
    icon: Flame,
  },
  {
    type: 'Happy',
    label: 'Happy & Uplifting',
    emoji: '🌟',
    tagline: 'Feel-good comedy, joyful escapism & vibrant wonder',
    gradient: 'from-amber-950/60 via-yellow-950/30 to-black',
    border: 'border-amber-500/40 hover:border-amber-400',
    icon: Smile,
  },
  {
    type: 'Romantic',
    label: 'Romantic',
    emoji: '💖',
    tagline: 'Intimate chemistry, bittersweet love stories',
    gradient: 'from-pink-950/60 via-rose-950/40 to-black',
    border: 'border-pink-500/40 hover:border-pink-400',
    icon: Heart,
  },
  {
    type: 'Motivated',
    label: 'Motivated & Driven',
    emoji: '🔥',
    tagline: 'Triumph over adversity, passion & greatness',
    gradient: 'from-cyan-950/60 via-blue-950/40 to-black',
    border: 'border-cyan-500/40 hover:border-cyan-400',
    icon: Zap,
  },
  {
    type: 'Relaxed',
    label: 'Relaxed & Chill',
    emoji: '🧘',
    tagline: 'Atmospheric aesthetics, gentle pacing & serene beauty',
    gradient: 'from-emerald-950/60 via-teal-950/40 to-black',
    border: 'border-emerald-500/40 hover:border-emerald-400',
    icon: Wind,
  },
  {
    type: 'Sad',
    label: 'Cathartic & Emotional',
    emoji: '🌧️',
    tagline: 'Poignant cinema for a deep emotional release',
    gradient: 'from-blue-950/60 via-slate-900 to-black',
    border: 'border-blue-500/40 hover:border-blue-400',
    icon: Frown,
  },
  {
    type: 'Excited',
    label: 'Hyped & Excited',
    emoji: '⚡',
    tagline: 'Blockbuster spectacles and unstoppable fun',
    gradient: 'from-violet-950/60 via-fuchsia-950/40 to-black',
    border: 'border-fuchsia-500/40 hover:border-fuchsia-400',
    icon: Zap,
  },
];

export const MoodRecommender: React.FC<MoodRecommenderProps> = ({
  movies,
  onSelectMovie,
  onPlayTrailer,
  onToggleWatchlist,
  isInWatchlist,
}) => {
  const [selectedMood, setSelectedMood] = useState<MoodType>('Mind-Bending');

  const currentMoodConfig = MOODS.find((m) => m.type === selectedMood) || MOODS[0];

  // Filter movies matching selected mood
  const filteredMovies = movies.filter((m) =>
    m.moods.some((md) => md.toLowerCase() === selectedMood.toLowerCase())
  );

  const displayMovies = filteredMovies.length > 0 ? filteredMovies : movies.slice(0, 6);

  return (
    <div id="mood-recommender-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-900/50 to-[#E50914]/40 border border-purple-500/30 text-purple-200 text-xs font-bold shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>Emotion-Driven AI Engine</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          How Are You Feeling Today?
        </h2>
        <p className="text-sm text-zinc-400 max-w-xl">
          Select your current mood, and MovieMind AI will calibrate an emotional frequency match to stream the perfect cinematic experience.
        </p>
      </div>

      {/* Mood Selector Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {MOODS.map((mood) => {
          const isSelected = selectedMood === mood.type;
          return (
            <button
              key={mood.type}
              onClick={() => setSelectedMood(mood.type)}
              className={`relative p-4 rounded-2xl border text-left transition-all duration-300 overflow-hidden cursor-pointer ${
                isSelected
                  ? `bg-gradient-to-br ${mood.gradient} ${mood.border} shadow-[0_0_25px_rgba(229,9,20,0.3)] scale-[1.03] ring-1 ring-white/30`
                  : 'bg-[#18181c] border-white/10 hover:border-white/20 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{mood.emoji}</span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-[#E50914] animate-ping" />
                )}
              </div>
              <div className="text-sm font-bold text-white mb-1">{mood.label}</div>
              <div className="text-[11px] text-zinc-400 line-clamp-2 leading-snug">
                {mood.tagline}
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Mood Curation Banner */}
      <div className={`p-6 rounded-2xl bg-gradient-to-r ${currentMoodConfig.gradient} border ${currentMoodConfig.border} shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4`}>
        <div className="flex items-center gap-4">
          <div className="text-4xl">{currentMoodConfig.emoji}</div>
          <div>
            <div className="text-lg font-bold text-white flex items-center gap-2">
              <span>{currentMoodConfig.label} Movie Mix</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-black/60 text-zinc-300 font-mono">
                {displayMovies.length} Curated Films
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 mt-0.5">
              AI tuned with high psychological resonance for: {currentMoodConfig.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Curation Movie Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {displayMovies.map((movie, index) => {
          const inList = isInWatchlist(movie.movieId || movie.id);
          return (
            <div
              key={`mood-${movie.id || movie.movieId}-${index}`}
              onClick={() => onSelectMovie(movie)}
              className="group relative rounded-xl overflow-hidden bg-zinc-900 border border-white/10 hover:border-[#E50914] transition-all duration-300 hover:scale-[1.03] cursor-pointer shadow-lg"
            >
              <div className="relative aspect-[2/3]">
                <img
                  src={movie.poster}
                  alt={movie.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-90" />

                {/* Score */}
                <div className="absolute top-2 right-2">
                  <span className="px-1.5 py-0.5 rounded bg-black/70 text-amber-400 text-[10px] font-bold">
                    ★ {movie.rating}
                  </span>
                </div>

                {/* Bottom Details */}
                <div className="absolute bottom-2 left-2 right-2 space-y-1">
                  <div className="text-xs font-bold text-white truncate drop-shadow">
                    {movie.title}
                  </div>
                  <div className="text-[10px] text-zinc-300 flex items-center justify-between">
                    <span>{movie.releaseYear}</span>
                    <span className="text-emerald-300 font-medium">{movie.matchScore || 96}% Match</span>
                  </div>

                  {/* Actions */}
                  <div className="pt-1 flex items-center gap-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrailer(movie);
                      }}
                      className="p-1 rounded-full bg-white text-black hover:bg-zinc-200"
                      title="Play Trailer"
                    >
                      <Play className="w-3 h-3 fill-current ml-0.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWatchlist(movie);
                      }}
                      className={`p-1 rounded-full border ${
                        inList ? 'bg-emerald-900 border-emerald-400 text-emerald-300' : 'bg-black/60 border-white/40 text-white'
                      }`}
                      title="Watchlist"
                    >
                      {inList ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
