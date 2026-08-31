import React, { useState, useEffect } from 'react';
import { Mic, X, Sparkles, Volume2, Search, ArrowRight } from 'lucide-react';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
}

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  isOpen,
  onClose,
  onSearch,
}) => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sampleCommands = [
    'Show sci-fi movies',
    'Recommend movies like Inception',
    'Suggest comedy movies',
    'Find Denis Villeneuve films',
    'Show top rated movies',
  ];

  useEffect(() => {
    if (!isOpen) return;

    setTranscript('');
    setError(null);

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech Recognition is not supported on this browser. Try clicking one of the sample voice commands.');
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        setTranscript(text);

        if (event.results[0].isFinal) {
          setTimeout(() => {
            onSearch(text);
            onClose();
          }, 800);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setError('Microphone permission was denied. You can test by clicking sample commands below.');
        } else {
          setError('Could not capture audio. Please try speaking again.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();

      return () => {
        recognition.abort();
      };
    } catch (err: any) {
      console.warn(err);
      setError('Could not start microphone listener.');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      id="voice-search-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-lg bg-[#18181e] border border-white/15 rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 text-center text-zinc-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Pulsing Mic Visualizer */}
        <div className="flex justify-center my-6">
          <div className="relative">
            {isListening && (
              <>
                <div className="absolute inset-0 rounded-full bg-[#E50914] animate-ping opacity-40" />
                <div className="absolute -inset-4 rounded-full bg-[#E50914]/20 animate-pulse" />
              </>
            )}
            <div className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all ${
              isListening 
                ? 'bg-gradient-to-tr from-[#E50914] to-purple-600 text-white scale-110 shadow-[0_0_40px_rgba(229,9,20,0.6)]' 
                : 'bg-zinc-800 text-zinc-400'
            }`}>
              <Mic className="w-10 h-10" />
            </div>
          </div>
        </div>

        {/* Status & Live Transcript */}
        <div className="space-y-3 mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {isListening ? 'Listening...' : transcript ? 'Recognized Voice Command' : 'Voice Search'}
          </h3>
          
          <div className="min-h-[50px] flex items-center justify-center px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-sm sm:text-base text-zinc-200 font-medium">
            {transcript || (
              <span className="text-zinc-500 italic">
                {isListening ? 'Say a title, actor, genre or mood...' : 'Click a command below or tap mic'}
              </span>
            )}
          </div>

          {error && (
            <p className="text-xs text-amber-400">{error}</p>
          )}
        </div>

        {/* Sample Voice Commands */}
        <div className="text-left space-y-2 pt-2 border-t border-white/10">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#E50914]" /> Quick Voice Shortcuts
          </div>
          <div className="flex flex-wrap gap-2">
            {sampleCommands.map((cmd) => (
              <button
                key={cmd}
                onClick={() => {
                  onSearch(cmd);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer text-left"
              >
                <span>"{cmd}"</span>
                <ArrowRight className="w-3 h-3 text-zinc-500" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
