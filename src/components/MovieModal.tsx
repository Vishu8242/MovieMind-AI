import React, { useState, useEffect } from 'react';
import { 
  X, Play, Plus, Check, Star, ThumbsUp, Sparkles, Clock, Calendar, 
  Film, User as UserIcon, Send, Share2, Heart, CheckCircle2, MessageSquare, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Movie, Review, User } from '../types';

interface MovieModalProps {
  movie: Movie | null;
  currentUser: User | null;
  onClose: () => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (movieId: string) => boolean;
  onSelectMovie: (movie: Movie) => void;
  allMovies: Movie[];
}

export const MovieModal: React.FC<MovieModalProps> = ({
  movie,
  currentUser,
  onClose,
  onPlayTrailer,
  onToggleWatchlist,
  isInWatchlist,
  onSelectMovie,
  allMovies,
}) => {
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isWatched, setIsWatched] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'similar'>('overview');

  useEffect(() => {
    if (!movie) return;

    // Fetch reviews for this movie
    fetch(`/api/reviews?movieId=${movie.movieId || movie.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.reviews) setReviews(data.reviews);
      })
      .catch(console.error);

    // Fetch user rating
    if (currentUser) {
      fetch(`/api/ratings?userId=${currentUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.ratings) {
            const match = data.ratings.find((r: any) => r.movieId === movie.movieId || r.movieId === movie.id);
            if (match) setUserRating(match.rating);
            else setUserRating(0);
          }
        })
        .catch(console.error);
    }
  }, [movie, currentUser]);

  if (!movie) return null;

  const inList = isInWatchlist(movie.movieId || movie.id);

  // Similar movies
  const similarMovies = allMovies
    .filter(m => (m.movieId || m.id) !== (movie.movieId || movie.id))
    .filter(m => m.genres.some(g => movie.genres.includes(g)))
    .slice(0, 6);

  // Handle submitting star rating
  const handleRateMovie = async (ratingVal: number) => {
    setUserRating(ratingVal);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });

    if (currentUser) {
      try {
        await fetch('/api/ratings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            movieId: movie.movieId || movie.id,
            rating: ratingVal,
          }),
        });
      } catch (err) {
        console.error('Failed to submit rating', err);
      }
    }
  };

  // Handle submitting a review
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    setIsSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || 'usr-1',
          movieId: movie.movieId || movie.id,
          review: newReviewText.trim(),
          rating: newReviewRating,
        }),
      });
      const data = await res.json();
      if (data.review) {
        setReviews([data.review, ...reviews]);
        setNewReviewText('');
        confetti({ particleCount: 40, spread: 50 });
      }
    } catch (err) {
      console.error('Failed to post review', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Handle liking review
  const handleLikeReview = async (reviewId: string) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id || 'usr-1' }),
      });
      const data = await res.json();
      if (data.success) {
        setReviews(reviews.map(r => r.id === reviewId ? { ...r, likes: data.likes } : r));
      }
    } catch (err) {
      console.error('Failed to like review', err);
    }
  };

  return (
    <div 
      id="movie-details-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6"
    >
      <div className="relative w-full max-w-4xl bg-[#18181c] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-8 text-zinc-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-10 h-10 rounded-full bg-black/70 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Header with Backdrop / Video Player */}
        <div className="relative aspect-video max-h-[420px] w-full bg-black">
          <img
            src={movie.backdrop || movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover object-center filter brightness-90"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#18181c] via-[#18181c]/40 to-transparent" />

          {/* Floating Actions on Backdrop */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-md">
                <Sparkles className="w-3.5 h-3.5" /> {movie.matchScore || 98}% AI Match For You
              </span>
              <h1 className="font-['Bebas_Neue'] text-4xl sm:text-5xl md:text-6xl text-white tracking-wider leading-none drop-shadow-lg">
                {movie.title}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onPlayTrailer(movie)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-black font-bold text-sm shadow-xl transition-transform hover:scale-105 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Trailer</span>
              </button>

              <button
                onClick={() => onToggleWatchlist(movie)}
                className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                  inList 
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300' 
                    : 'bg-black/60 border-white/20 text-white hover:bg-white/10'
                }`}
                title={inList ? 'In Watchlist' : 'Add to Watchlist'}
              >
                {inList ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-6 px-6 pt-4 border-b border-white/10 text-sm font-medium">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 relative transition-colors cursor-pointer ${
              activeTab === 'overview' ? 'text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Overview
            {activeTab === 'overview' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E50914]" />}
          </button>
          
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 relative transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'reviews' ? 'text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span>Reviews</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 text-zinc-300">
              {reviews.length}
            </span>
            {activeTab === 'reviews' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E50914]" />}
          </button>

          <button
            onClick={() => setActiveTab('similar')}
            className={`pb-3 relative transition-colors cursor-pointer ${
              activeTab === 'similar' ? 'text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            More Like This
            {activeTab === 'similar' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E50914]" />}
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Left 2 Cols: Main Info */}
              <div className="md:col-span-2 space-y-6">
                
                {/* Metadata Pills */}
                <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                  <span className="text-amber-400 font-bold flex items-center gap-1">
                    <Star className="w-4 h-4 fill-current" /> {movie.rating} / 10
                  </span>
                  <span className="text-zinc-400">({movie.voteCount?.toLocaleString()} votes)</span>
                  <span className="text-zinc-500">•</span>
                  <span className="text-zinc-300">{movie.releaseYear}</span>
                  <span className="text-zinc-500">•</span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-zinc-300 text-xs font-semibold">
                    {movie.maturityRating}
                  </span>
                  <span className="text-zinc-500">•</span>
                  <span className="text-zinc-300">{movie.runtime} min</span>
                  <span className="px-2 py-0.5 rounded bg-[#E50914]/20 border border-[#E50914]/40 text-[#E50914] text-xs font-bold">
                    {movie.quality}
                  </span>
                </div>

                {/* Synopsis */}
                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Synopsis
                  </h3>
                  <p className="text-zinc-200 text-sm sm:text-base leading-relaxed">
                    {movie.overview}
                  </p>
                </div>

                {/* AI Recommendation Explanation Box */}
                {movie.aiReason && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-red-950/30 via-purple-950/20 to-zinc-900 border border-red-500/30">
                    <div className="flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-[#E50914] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-white flex items-center gap-2">
                          <span>AI Recommendation Logic</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-900/50 text-purple-200">
                            Hybrid Engine
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-normal">
                          {movie.aiReason}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Interactive Star Rating Widget */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">Rate this Movie</span>
                    {userRating > 0 && (
                      <span className="text-xs text-amber-300 font-medium">
                        You rated: {userRating} / 5 Stars
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRateMovie(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-125 cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            (hoverRating || userRating) >= star
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Keywords & Themes
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {movie.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-zinc-800 border border-zinc-700 text-xs text-zinc-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Cast & Crew info */}
              <div className="space-y-6 bg-white/[0.02] p-5 rounded-xl border border-white/5 text-xs sm:text-sm">
                <div>
                  <span className="text-zinc-400 block mb-1 font-medium">Director</span>
                  <span className="text-white font-semibold text-base">{movie.director}</span>
                </div>

                <div>
                  <span className="text-zinc-400 block mb-2 font-medium">Starring Cast</span>
                  <div className="space-y-2.5">
                    {movie.cast.map((c, i) => (
                      <div key={i} className="flex items-center justify-between py-1 border-b border-white/5">
                        <span className="text-white font-medium">{c.name}</span>
                        <span className="text-zinc-400 italic text-xs">{c.role}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-zinc-400 block mb-1.5 font-medium">Genres</span>
                  <div className="flex flex-wrap gap-1.5">
                    {movie.genres.map((g) => (
                      <span key={g} className="px-2 py-0.5 rounded bg-white/10 text-zinc-200 text-xs">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-zinc-400 block mb-1.5 font-medium">Mood Matching</span>
                  <div className="flex flex-wrap gap-1.5">
                    {movie.moods.map((m) => (
                      <span key={m} className="px-2 py-0.5 rounded-full bg-purple-950 border border-purple-800 text-purple-300 text-xs">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              
              {/* Write Review Form */}
              <form onSubmit={handleAddReview} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#E50914]" /> Write a Community Review
                  </h4>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setNewReviewRating(s)}
                        className="cursor-pointer"
                      >
                        <Star className={`w-4 h-4 ${newReviewRating >= s ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Share your thoughts on the cinematography, plot twists, soundtrack..."
                  rows={3}
                  className="w-full bg-black/50 border border-white/15 rounded-lg p-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#E50914]"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingReview || !newReviewText.trim()}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#E50914] hover:bg-red-700 text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post Review</span>
                  </button>
                </div>
              </form>

              {/* Reviews List */}
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 text-sm">
                    No reviews yet. Be the first cinephile to leave a review!
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={rev.userAvatar}
                            alt={rev.userName}
                            className="w-8 h-8 rounded-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="text-sm font-semibold text-white">{rev.userName}</div>
                            <div className="text-[11px] text-zinc-400">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                        {rev.review}
                      </p>

                      <div className="flex items-center justify-between pt-1 border-t border-white/5 text-xs text-zinc-400">
                        <button
                          onClick={() => handleLikeReview(rev.id)}
                          className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>{rev.likes} Likes</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SIMILAR MOVIES */}
          {activeTab === 'similar' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {similarMovies.map((sim) => (
                <div
                  key={sim.id}
                  onClick={() => onSelectMovie(sim)}
                  className="group rounded-xl overflow-hidden bg-zinc-900 border border-white/10 hover:border-[#E50914] cursor-pointer transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="relative aspect-[2/3]">
                    <img
                      src={sim.poster}
                      alt={sim.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="text-xs font-bold text-white truncate">{sim.title}</div>
                      <div className="flex items-center justify-between text-[10px] text-zinc-300 mt-0.5">
                        <span className="text-amber-400">★ {sim.rating}</span>
                        <span>{sim.releaseYear}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
