export interface Movie {
  id: string;
  movieId: string;
  title: string;
  originalTitle?: string;
  overview: string;
  poster: string;
  backdrop: string;
  releaseDate: string;
  releaseYear: number;
  rating: number; // 0-10
  voteCount: number;
  runtime: number; // minutes
  genres: string[];
  cast: { name: string; role: string; photo?: string }[];
  director: string;
  trailerUrl: string; // YouTube embed ID or video url
  matchScore?: number; // 0-100%
  aiReason?: string;
  tags: string[];
  moods: ('Happy' | 'Sad' | 'Romantic' | 'Motivated' | 'Excited' | 'Relaxed' | 'Adrenaline' | 'Mind-Bending')[];
  maturityRating: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
  quality: '4K Ultra HD' | 'HD' | 'IMAX Enhanced';
  isTrending?: boolean;
  isPopular?: boolean;
  isTopRated?: boolean;
  isUpcoming?: boolean;
  rank?: number;
}

export interface User {
  id: string;
  uid: string;
  name: string;
  email: string;
  profilePhoto: string;
  faceRegistered: boolean;
  faceEncoding?: number[]; // Feature vector representation
  favoriteGenres: string[];
  preferredGenres?: string[];
  watchStreak?: number;
  totalHoursWatched?: number;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Rating {
  id: string;
  userId: string;
  movieId: string;
  rating: number; // 1 to 5 stars
  timestamp: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  movieId: string;
  movieTitle: string;
  rating: number;
  review: string;
  likes: number;
  likedBy: string[]; // userIds
  createdAt: string;
}

export interface WatchlistItem {
  movieId: string;
  userId: string;
  addedAt: string;
  isWatched: boolean;
  isFavorite: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  movieIds?: string[];
  suggestedPrompts?: string[];
}

export type MoodType = 'Happy' | 'Sad' | 'Romantic' | 'Motivated' | 'Excited' | 'Relaxed' | 'Adrenaline' | 'Mind-Bending';

export interface AnalyticsData {
  totalUsers: number;
  activeUsers: number;
  totalMovies: number;
  totalRatings: number;
  totalReviews: number;
  averageRating: number;
  userGrowth: { month: string; users: number; active: number }[];
  genreDistribution: { genre: string; count: number; percentage: number }[];
  ratingBreakdown: { stars: string; count: number }[];
  topRatedMovies: { title: string; rating: number; votes: number }[];
  dailyStreams: { day: string; streams: number; aiQueries: number }[];
}
