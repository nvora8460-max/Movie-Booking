import React from "react";
import { X } from "lucide-react";

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  // If already embed URL
  if (url.includes("youtube.com/embed/")) return url;
  // Extract video ID from youtube.com/watch?v=ID or youtu.be/ID
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
  }
  return url;
};

const TrailerModal = ({ isOpen, onClose, trailerUrl, movieTitle }) => {
  if (!isOpen || !trailerUrl) return null;

  const embedUrl = getYouTubeEmbedUrl(trailerUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-lg animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20">
        {/* Header bar */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent z-10 flex items-center justify-between pointer-events-none">
          <span className="text-sm font-bold text-white tracking-wide truncate max-w-[80%] pointer-events-auto">
            Official Trailer: {movieTitle}
          </span>
          <button
            onClick={onClose}
            className="pointer-events-auto p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 hover:scale-105 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <iframe
          src={embedUrl}
          title={movieTitle || "Trailer"}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
};

export default TrailerModal;
