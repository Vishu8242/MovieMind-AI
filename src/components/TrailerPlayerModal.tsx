import React from 'react';
import { X, Play, Sparkles, Volume2, VolumeX, Maximize } from 'lucide-react';
import { Movie } from '../types';

interface TrailerPlayerModalProps {
  movie: Movie | null;
  onClose: () => void;
}

export const TrailerPlayerModal: React.FC<TrailerPlayerModalProps> = ({
  movie,
  onClose,
}) => {
  if (!movie) return null;

  return (
    <div 
      id="trailer-theater-modal"
      className="fixed inset-0 z-50 overflow-hidden bg-black/95 backdrop-blur-2xl flex items-center justify-center p-2 sm:p-6"
    >
      <div className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(229,9,20,0.5)] border border-white/20">
        
        {/* Top Control Bar */}
        <div className="absolute top-0 left-0 right-0 z-30 p-4 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-['Bebas_Neue'] text-xl sm:text-2xl text-white tracking-wider">
              {movie.title}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#E50914] text-[10px] font-bold text-white uppercase tracking-wider">
              Official Trailer • {movie.quality}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/60 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Embedded Video Player (YouTube Embed or direct video stream) */}
        <iframe
          src={movie.trailerUrl}
          title={`${movie.title} Official Trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    </div>
  );
};
