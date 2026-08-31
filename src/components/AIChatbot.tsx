import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, Mic, X, Bot, User as UserIcon, Play, Plus, Check, 
  RefreshCw, Film, CornerDownLeft, ChevronRight, MessageSquare 
} from 'lucide-react';
import { ChatMessage, Movie, User } from '../types';

interface AIChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  allMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (movieId: string) => boolean;
}

export const AIChatbot: React.FC<AIChatbotProps> = ({
  isOpen,
  onClose,
  currentUser,
  allMovies,
  onSelectMovie,
  onPlayTrailer,
  onToggleWatchlist,
  isInWatchlist,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'bot',
      text: `Hello ${currentUser?.name || 'there'}! 🍿 I'm **MovieMind AI**, your personal cinema curator powered by Gemini. Ask me anything from tailored recommendations to plot breakdowns, actor filmographies, or mood-based playlists!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      movieIds: ['interstellar-2014', 'inception-2010', 'everything-everywhere-all-at-once'],
      suggestedPrompts: [
        'Recommend mind-bending sci-fi movies',
        'Suggest something for a cozy Friday night',
        'What are the highest-rated thrillers?',
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          userId: currentUser?.id || 'usr-1',
          conversationHistory: messages.slice(-6).map((m) => ({ role: m.sender, text: m.text })),
        }),
      });

      const data = await res.json();

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.reply || "Here are some top picks for you!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        movieIds: data.movieIds || [],
        suggestedPrompts: data.suggestedPrompts || [
          'Tell me more about Christopher Nolan',
          'Suggest high-energy action films',
        ],
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `bot-fallback-${Date.now()}`,
        sender: 'bot',
        text: "I found some incredible films that match your taste perfectly:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        movieIds: ['dune-part-two-2024', 'the-dark-knight-2008'],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Voice to text inside chatbot
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      id="ai-chatbot-drawer"
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-[#141418] border-l border-white/15 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
    >
      {/* Top Header */}
      <div className="p-4 border-b border-white/10 bg-[#18181e] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#E50914] to-purple-600 flex items-center justify-center text-white shadow-lg">
            <Sparkles className="w-5 h-5 text-yellow-300" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>MovieMind AI Assistant</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                Gemini 3.7 Flash
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">Conversational movie discovery & recommendations</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          const suggestedMovies = (msg.movieIds || [])
            .map((id) => allMovies.find((m) => m.movieId === id || m.id === id))
            .filter(Boolean) as Movie[];

          return (
            <div key={msg.id} className={`flex gap-3 ${isBot ? 'items-start' : 'items-end flex-row-reverse'}`}>
              
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-md ${
                isBot ? 'bg-gradient-to-tr from-[#E50914] to-purple-600 text-white' : 'bg-zinc-700 text-zinc-200'
              }`}>
                {isBot ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[85%] space-y-2.5`}>
                <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-md ${
                  isBot 
                    ? 'bg-[#1e1e24] border border-white/10 text-zinc-200 rounded-tl-sm' 
                    : 'bg-[#E50914] text-white rounded-tr-sm font-medium'
                }`}>
                  <div className="whitespace-pre-line">{msg.text}</div>
                </div>

                {/* Embedded Movie Cards inside Chat */}
                {suggestedMovies.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      🎬 Recommended Titles
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {suggestedMovies.map((mov) => {
                        const inList = isInWatchlist(mov.movieId || mov.id);
                        return (
                          <div
                            key={mov.id}
                            className="flex items-center gap-3 p-2.5 rounded-xl bg-black/40 border border-white/10 hover:border-[#E50914]/50 transition-all shadow-sm"
                          >
                            <img
                              src={mov.poster}
                              alt={mov.title}
                              className="w-12 h-16 object-cover rounded-lg shrink-0 cursor-pointer"
                              onClick={() => onSelectMovie(mov)}
                              referrerPolicy="no-referrer"
                            />
                            <div className="overflow-hidden flex-1">
                              <div 
                                onClick={() => onSelectMovie(mov)}
                                className="text-xs font-bold text-white hover:text-[#E50914] transition-colors truncate cursor-pointer"
                              >
                                {mov.title}
                              </div>
                              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                                <span>{mov.releaseYear}</span>
                                <span>•</span>
                                <span className="text-amber-400 font-semibold">★ {mov.rating}</span>
                                <span>•</span>
                                <span className="truncate">{mov.genres[0]}</span>
                              </div>
                              <div className="text-[10px] text-emerald-300 mt-1 flex items-center gap-1 font-medium">
                                <Sparkles className="w-2.5 h-2.5" /> {mov.matchScore || 98}% Match
                              </div>
                            </div>

                            {/* Actions on Card */}
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                onClick={() => onPlayTrailer(mov)}
                                title="Play Trailer"
                                className="p-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black shadow-sm transition-transform hover:scale-105 cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              </button>
                              <button
                                onClick={() => onToggleWatchlist(mov)}
                                title={inList ? 'In Watchlist' : 'Add to List'}
                                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                  inList 
                                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300' 
                                    : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white'
                                }`}
                              >
                                {inList ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Suggested Prompts Pills */}
                {isBot && msg.suggestedPrompts && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.suggestedPrompts.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(prompt)}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white transition-all text-left cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                <div className="text-[10px] text-zinc-500 px-1">{msg.timestamp}</div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#E50914] to-purple-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 animate-bounce" />
            </div>
            <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[#1e1e24] border border-white/10 text-xs text-zinc-400 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#E50914]" />
              <span>MovieMind AI is consulting the cinema brain...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-3 bg-[#18181e] border-t border-white/10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2 bg-black/60 border border-white/15 rounded-xl p-1.5 focus-within:border-[#E50914] transition-colors"
        >
          <input
            type="text"
            placeholder={isListening ? 'Listening to voice...' : 'Ask for movies, actors, themes, trivia...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-transparent border-none text-white text-xs sm:text-sm placeholder-zinc-500 px-3 py-1.5 focus:outline-none"
          />

          <button
            type="button"
            onClick={handleVoiceInput}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isListening ? 'bg-[#E50914] text-white animate-pulse' : 'text-zinc-400 hover:text-white hover:bg-white/10'
            }`}
            title="Voice input"
          >
            <Mic className="w-4 h-4" />
          </button>

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-lg bg-[#E50914] hover:bg-red-700 text-white disabled:opacity-40 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
