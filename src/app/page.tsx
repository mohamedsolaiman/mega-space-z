'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// Types
interface MovieItem {
  id: number;
  title?: string;
  name?: string;
  backdrop_path: string | null;
  poster_path: string | null;
  overview: string;
  media_type: string;
  vote_average: number;
  genre_ids: number[];
  release_date?: string;
  first_air_date?: string;
  original_language?: string;
  runtime?: number;
  number_of_seasons?: number;
  popularity?: number;
}

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface SeasonInfo {
  season_number: number;
  name: string;
  episode_count: number;
}

interface EpisodeInfo {
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  runtime?: number;
}

interface GenreMap {
  [key: number]: string;
}

type TabType = 'home' | 'movies' | 'tvshows' | 'search' | 'mylist';

const IMAGE_BASE = 'https://image.tmdb.org/t/p/';
const VIDKING_BASE = 'https://www.vidking.net/embed';

// Genre mapping
const GENRE_MAP: GenreMap = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
  10759: 'Action & Adventure', 10762: 'Kids', 10763: 'News', 10764: 'Reality',
  10765: 'Sci-Fi & Fantasy', 10766: 'Soap', 10767: 'Talk', 10768: 'War & Politics',
};

// Genre filter options
const GENRE_FILTERS = [
  'ALL', 'ACTION', 'ADVENTURE', 'ANIMATION', 'COMEDY', 'CRIME', 'DOCUMENTARY',
  'DRAMA', 'HORROR', 'MYSTERY', 'ROMANCE', 'SCI-FI', 'THRILLER', 'WAR',
  'WESTERN', 'FANTASY', 'MUSIC', 'FAMILY', 'HISTORY'
];

const GENRE_ID_MAP: { [key: string]: number } = {
  'ACTION': 28, 'ADVENTURE': 12, 'ANIMATION': 16, 'COMEDY': 35, 'CRIME': 80,
  'DOCUMENTARY': 99, 'DRAMA': 18, 'HORROR': 27, 'MYSTERY': 9648, 'ROMANCE': 10749,
  'SCI-FI': 878, 'THRILLER': 53, 'WAR': 10752, 'WESTERN': 37, 'FANTASY': 14,
  'MUSIC': 10402, 'FAMILY': 10751, 'HISTORY': 36
};

// SVG Icons
function PlayIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PlusIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CheckIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function SearchIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function ChevronLeftIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function ShareIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );
}

function HeartIcon({ size = 20, filled = false }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}

function TrashIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2782-3.68-.2782-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286z" />
    </svg>
  );
}

// API fetch helper
async function fetchTMDB(endpoint: string): Promise<any> {
  const res = await fetch(`/api/tmdb?endpoint=${encodeURIComponent(endpoint)}`);
  if (!res.ok) throw new Error('API fetch failed');
  return res.json();
}

// localStorage helpers for My List
function loadMyList(): MovieItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('cinema_watchlist');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveMyList(items: MovieItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('cinema_watchlist', JSON.stringify(items));
  } catch {
    // ignore
  }
}

// Scroll Row Component
function ContentRow({
  title,
  items,
  onPlay,
  myListIds,
  onToggleList,
}: {
  title: string;
  items: MovieItem[];
  onPlay: (item: MovieItem) => void;
  myListIds: Set<number>;
  onToggleList: (item: MovieItem) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.75;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <section className="mb-8">
      <h2 className="font-bebas text-2xl md:text-3xl tracking-wider text-white mb-4 px-4 md:px-12">
        {title}
      </h2>
      <div className="relative group/row">
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 w-10 z-10 bg-gradient-to-r from-black/80 to-transparent flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity"
          aria-label="Scroll left"
        >
          <ChevronLeftIcon size={24} />
        </button>
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-12 pb-2"
        >
          {items.map((item, index) => (
            <MovieCard
              key={`${item.id}-${item.media_type}-${index}`}
              item={item}
              onPlay={onPlay}
              isInList={myListIds.has(item.id)}
              onToggleList={onToggleList}
            />
          ))}
        </div>
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 w-10 z-10 bg-gradient-to-l from-black/80 to-transparent flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity"
          aria-label="Scroll right"
        >
          <ChevronRightIcon size={24} />
        </button>
      </div>
    </section>
  );
}

// Movie Card Component
function MovieCard({
  item,
  onPlay,
  isInList,
  onToggleList,
}: {
  item: MovieItem;
  onPlay: (item: MovieItem) => void;
  isInList: boolean;
  onToggleList: (item: MovieItem) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const title = item.title || item.name || 'Unknown';
  const posterUrl = item.poster_path
    ? `${IMAGE_BASE}w342${item.poster_path}`
    : '/placeholder-poster.svg';

  return (
    <div
      className="flex-shrink-0 w-[140px] md:w-[180px] movie-card-hover relative cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900">
        <img
          src={posterUrl}
          alt={title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {/* Hover overlay */}
        <div
          className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3 transition-opacity duration-200"
          style={{ opacity: isHovered ? 1 : 0 }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPlay(item);
            }}
            className="w-12 h-12 rounded-full bg-[#E3001B] flex items-center justify-center hover:bg-[#ff1a2f] transition-colors"
            aria-label={`Play ${title}`}
          >
            <PlayIcon size={24} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleList(item);
            }}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
            aria-label={isInList ? 'Remove from list' : 'Add to list'}
          >
            {isInList ? <CheckIcon size={18} /> : <PlusIcon size={18} />}
          </button>
        </div>
      </div>
      {/* Title below poster */}
      <div className="mt-2 px-1">
        <h3 className="text-xs md:text-sm text-white truncate font-medium">{title}</h3>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-[#888] uppercase">
            {item.media_type === 'tv' ? 'TV' : 'Movie'}
          </span>
          {item.vote_average > 0 && (
            <span className="text-[10px] text-[#888]">
              {Math.round(item.vote_average * 10)}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Hero Banner Component — Full screen
function HeroBanner({
  items,
  onPlay,
  myListIds,
  onToggleList,
}: {
  items: MovieItem[];
  onPlay: (item: MovieItem) => void;
  myListIds: Set<number>;
  onToggleList: (item: MovieItem) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    const timer = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
        setIsTransitioning(false);
      }, 500);
    }, 6000);
    return () => clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return <div className="h-screen bg-black" />;

  const currentItem = items[currentIndex];
  const title = currentItem.title || currentItem.name || 'Unknown';
  const backdropUrl = currentItem.backdrop_path
    ? `${IMAGE_BASE}original${currentItem.backdrop_path}`
    : '';

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Background image */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-500 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ backgroundImage: `url(${backdropUrl})` }}
      />
      {/* Top gradient for header readability */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent z-[5]" />
      {/* Gradient overlays */}
      <div className="hero-gradient absolute inset-0" />
      <div className="hero-gradient-side absolute inset-0" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 z-10 pb-24 md:pb-12">
        <h1 className={`font-bebas text-4xl md:text-7xl tracking-wider text-white mb-4 transition-opacity duration-500 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}>
          {title}
        </h1>
        <p className={`text-sm md:text-base text-gray-300 max-w-2xl mb-6 line-clamp-2 md:line-clamp-3 transition-opacity duration-500 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}>
          {currentItem.overview}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => onPlay(currentItem)}
            className="flex items-center gap-2 px-6 py-3 bg-[#E3001B] text-white font-bold rounded hover:bg-[#ff1a2f] transition-colors active:scale-95"
          >
            <PlayIcon size={20} /> PLAY NOW
          </button>
          <button
            onClick={() => onToggleList(currentItem)}
            className="flex items-center gap-2 px-6 py-3 bg-white/20 text-white font-bold rounded hover:bg-white/30 transition-colors active:scale-95"
          >
            {myListIds.has(currentItem.id) ? <CheckIcon size={20} /> : <PlusIcon size={20} />}
            MY LIST
          </button>
        </div>

        {/* Slide indicators */}
        <div className="flex gap-2 mt-6">
          {items.slice(0, 8).map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsTransitioning(true);
                setTimeout(() => {
                  setCurrentIndex(index);
                  setIsTransitioning(false);
                }, 500);
              }}
              className={`h-1 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-8 bg-[#E3001B]'
                  : 'w-4 bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Detail Modal — Like original site: left info + right player
function DetailModal({
  item,
  cast,
  similar,
  onClose,
  myListIds,
  onToggleList,
}: {
  item: MovieItem;
  cast: CastMember[];
  similar: MovieItem[];
  onClose: () => void;
  myListIds: Set<number>;
  onToggleList: (item: MovieItem) => void;
}) {
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [seasons, setSeasons] = useState<SeasonInfo[]>([]);
  const [episodes, setEpisodes] = useState<EpisodeInfo[]>([]);
  const [detailData, setDetailData] = useState<MovieItem | null>(null);
  const [currentItem, setCurrentItem] = useState(item);
  const [isDesktop, setIsDesktop] = useState(false);

  const title = currentItem.title || currentItem.name || 'Unknown';
  const mediaType = currentItem.media_type || 'movie';
  const isInList = myListIds.has(currentItem.id);

  // Track screen size to render only ONE iframe
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Fetch detail + seasons for TV
  useEffect(() => {
    async function loadDetail() {
      try {
        const data = await fetchTMDB(`/${mediaType}/${currentItem.id}`);
        setDetailData(data);
        if (mediaType === 'tv' && data.seasons) {
          const validSeasons = data.seasons.filter((s: SeasonInfo) => s.season_number > 0);
          setSeasons(validSeasons);
        }
      } catch (err) {
        console.error('Detail fetch failed:', err);
      }
    }
    loadDetail();
  }, [currentItem.id, mediaType]);

  // Fetch episodes when season changes for TV
  useEffect(() => {
    if (mediaType !== 'tv') return;
    async function loadEpisodes() {
      try {
        const data = await fetchTMDB(`/tv/${currentItem.id}/season/${selectedSeason}`);
        setEpisodes(data.episodes || []);
        setSelectedEpisode(1);
      } catch (err) {
        console.error('Episodes fetch failed:', err);
      }
    }
    loadEpisodes();
  }, [currentItem.id, selectedSeason, mediaType]);

  const embedUrl = mediaType === 'tv'
    ? `${VIDKING_BASE}/tv/${currentItem.id}/${selectedSeason}/${selectedEpisode}?color=E3001B&autoPlay=true&nextEpisode=true&episodeSelector=true`
    : `${VIDKING_BASE}/movie/${currentItem.id}?color=E3001B&autoPlay=true`;

  const year = (currentItem.release_date || currentItem.first_air_date || '').slice(0, 4);
  const runtime = detailData?.runtime;
  const rating = currentItem.vote_average ? currentItem.vote_average.toFixed(1) : null;
  const genreNames = (currentItem.genre_ids || []).slice(0, 4).map(id => GENRE_MAP[id]).filter(Boolean);
  const currentEpisode = episodes.find(e => e.episode_number === selectedEpisode);

  const playerIframe = (
    <iframe
      key={embedUrl}
      src={embedUrl}
      title={`${title} — MEGA SPACE-Z Player`}
      className="w-full h-full stream-iframe"
      allowFullScreen
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
    />
  );

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-y-auto">
      {/* Close button */}
      <button
        onClick={onClose}
        className="fixed top-4 right-4 z-[60] w-10 h-10 rounded-full bg-[#E3001B] flex items-center justify-center hover:bg-[#ff1a2f] transition-colors"
        aria-label="Close"
      >
        <CloseIcon size={18} />
      </button>

      {isDesktop ? (
        /* Desktop: side-by-side layout */
        <div className="min-h-screen flex flex-row">
          {/* Left: Info panel */}
          <div className="w-[40%] p-6 lg:p-8 lg:pt-6 flex flex-col">
            {/* Poster + info row */}
            <div className="flex gap-6 mb-6">
              {currentItem.poster_path && (
                <img
                  src={`${IMAGE_BASE}w500${currentItem.poster_path}`}
                  alt={title}
                  className="w-[200px] min-w-[200px] rounded-xl"
                />
              )}
              <div className="flex-1">
                {/* Badge */}
                <span className="inline-block px-3 py-1 bg-[#E3001B]/20 text-[#E3001B] text-xs font-bold rounded-full mb-3">
                  {mediaType === 'tv' ? 'TV SHOW' : 'MOVIE'}
                </span>

                {/* Title */}
                <h2 className="font-bebas text-3xl md:text-4xl tracking-wider text-white mb-3">
                  {title}
                </h2>

                {/* Metadata row */}
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  {year && <span className="text-sm text-[#999]">{year}</span>}
                  {year && <span className="text-[#555]">•</span>}
                  {runtime && <span className="text-sm text-[#999]">{runtime} min</span>}
                  {runtime && <span className="text-[#555]">•</span>}
                  {rating && <span className="text-sm text-[#999]">{rating} ★</span>}
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 mb-4 flex-wrap">
                  <button
                    onClick={() => onToggleList(currentItem)}
                    className={`flex items-center gap-2 px-4 py-2 border border-white/10 rounded-full text-sm font-medium transition-colors ${
                      isInList ? 'bg-[#E3001B]/20 text-[#E3001B] border-[#E3001B]/30' : 'text-white hover:bg-white/5'
                    }`}
                  >
                    <HeartIcon size={16} filled={isInList} />
                    {isInList ? 'IN MY LIST' : 'ADD TO LIST'}
                  </button>
                  <button
                    className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-full text-sm font-medium text-white hover:bg-white/5 transition-colors"
                  >
                    <ShareIcon size={16} />
                    SHARE
                  </button>
                </div>

                {/* Genre pills */}
                {genreNames.length > 0 && (
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {genreNames.map((g) => (
                      <span key={g} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-[#999]">
                        {g}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-[#999] leading-relaxed mb-6 line-clamp-5">
              {currentItem.overview}
            </p>

            {/* Season/Episode selectors for TV */}
            {mediaType === 'tv' && seasons.length > 0 && (
              <div className="mb-6">
                <div className="flex gap-3 mb-3">
                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(Number(e.target.value))}
                    className="bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#E3001B] appearance-none cursor-pointer"
                  >
                    {seasons.map((s) => (
                      <option key={s.season_number} value={s.season_number} className="bg-black text-white">
                        Season {s.season_number}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedEpisode}
                    onChange={(e) => setSelectedEpisode(Number(e.target.value))}
                    className="bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#E3001B] appearance-none cursor-pointer flex-1"
                  >
                    {episodes.map((ep) => (
                      <option key={ep.episode_number} value={ep.episode_number} className="bg-black text-white">
                        E{String(ep.episode_number).padStart(2, '0')}: {ep.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Current episode info */}
                {currentEpisode && (
                  <div className="bg-[#111] rounded-xl p-4 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">
                        S{String(selectedSeason).padStart(2, '0')}E{String(selectedEpisode).padStart(2, '0')}
                      </span>
                    </div>
                    <h4 className="text-sm text-white font-medium mb-1">{currentEpisode.name}</h4>
                    {currentEpisode.overview && (
                      <p className="text-xs text-[#888] line-clamp-3">{currentEpisode.overview}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Cast */}
            {cast.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bebas text-xl tracking-wider text-white mb-3">CAST</h3>
                <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-3">
                  {cast.slice(0, 10).map((member) => (
                    <div key={member.id} className="flex-shrink-0 text-center">
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-[#1a1a1a] mx-auto mb-1">
                        {member.profile_path ? (
                          <img
                            src={`${IMAGE_BASE}w185${member.profile_path}`}
                            alt={member.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                            N/A
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 block w-14 truncate">{member.name}</span>
                      <span className="text-[9px] text-[#666] block w-14 truncate">{member.character}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* More Like This */}
            {similar.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bebas text-xl tracking-wider text-white mb-3">MORE LIKE THIS</h3>
                <div className="grid grid-cols-3 gap-2">
                  {similar.slice(0, 9).map((s) => (
                    <div
                      key={s.id}
                      className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#1a1a1a] cursor-pointer movie-card-hover"
                      onClick={() => setCurrentItem(s)}
                    >
                      {s.poster_path ? (
                        <img
                          src={`${IMAGE_BASE}w342${s.poster_path}`}
                          alt={s.title || s.name || ''}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                          No Image
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Video player (desktop) */}
          <div className="w-[60%] flex flex-col sticky top-0 h-screen">
            <div className="relative w-full aspect-video bg-black">
              {playerIframe}
            </div>
          </div>
        </div>
      ) : (
        /* Mobile: player on top, info below */
        <div>
          {/* Player on top (mobile) */}
          <div className="relative w-full aspect-video bg-black">
            {playerIframe}
          </div>

          {/* Info panel (mobile) */}
          <div className="w-full p-6 flex flex-col">
            {/* Badge */}
            <span className="inline-block px-3 py-1 bg-[#E3001B]/20 text-[#E3001B] text-xs font-bold rounded-full mb-3 w-fit">
              {mediaType === 'tv' ? 'TV SHOW' : 'MOVIE'}
            </span>

            {/* Title */}
            <h2 className="font-bebas text-3xl tracking-wider text-white mb-3">{title}</h2>

            {/* Metadata */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              {year && <span className="text-sm text-[#999]">{year}</span>}
              {year && <span className="text-[#555]">•</span>}
              {runtime && <span className="text-sm text-[#999]">{runtime} min</span>}
              {runtime && <span className="text-[#555]">•</span>}
              {rating && <span className="text-sm text-[#999]">{rating} ★</span>}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mb-4 flex-wrap">
              <button
                onClick={() => onToggleList(currentItem)}
                className={`flex items-center gap-2 px-4 py-2 border border-white/10 rounded-full text-sm font-medium transition-colors ${
                  isInList ? 'bg-[#E3001B]/20 text-[#E3001B] border-[#E3001B]/30' : 'text-white hover:bg-white/5'
                }`}
              >
                <HeartIcon size={16} filled={isInList} />
                {isInList ? 'IN MY LIST' : 'ADD TO LIST'}
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-full text-sm font-medium text-white hover:bg-white/5 transition-colors"
              >
                <ShareIcon size={16} />
                SHARE
              </button>
            </div>

            {/* Genre pills */}
            {genreNames.length > 0 && (
              <div className="flex gap-2 mb-4 flex-wrap">
                {genreNames.map((g) => (
                  <span key={g} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-[#999]">
                    {g}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            <p className="text-sm text-[#999] leading-relaxed mb-6">
              {currentItem.overview}
            </p>

            {/* Season/Episode selectors for TV */}
            {mediaType === 'tv' && seasons.length > 0 && (
              <div className="mb-6">
                <div className="flex gap-3 mb-3">
                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(Number(e.target.value))}
                    className="bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#E3001B] appearance-none cursor-pointer"
                  >
                    {seasons.map((s) => (
                      <option key={s.season_number} value={s.season_number} className="bg-black text-white">
                        Season {s.season_number}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedEpisode}
                    onChange={(e) => setSelectedEpisode(Number(e.target.value))}
                    className="bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#E3001B] appearance-none cursor-pointer flex-1"
                  >
                    {episodes.map((ep) => (
                      <option key={ep.episode_number} value={ep.episode_number} className="bg-black text-white">
                        E{String(ep.episode_number).padStart(2, '0')}: {ep.name}
                      </option>
                    ))}
                  </select>
                </div>

                {currentEpisode && (
                  <div className="bg-[#111] rounded-xl p-4 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">
                        S{String(selectedSeason).padStart(2, '0')}E{String(selectedEpisode).padStart(2, '0')}
                      </span>
                    </div>
                    <h4 className="text-sm text-white font-medium mb-1">{currentEpisode.name}</h4>
                    {currentEpisode.overview && (
                      <p className="text-xs text-[#888] line-clamp-3">{currentEpisode.overview}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Cast */}
            {cast.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bebas text-xl tracking-wider text-white mb-3">CAST</h3>
                <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-3">
                  {cast.slice(0, 10).map((member) => (
                    <div key={member.id} className="flex-shrink-0 text-center">
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-[#1a1a1a] mx-auto mb-1">
                        {member.profile_path ? (
                          <img
                            src={`${IMAGE_BASE}w185${member.profile_path}`}
                            alt={member.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                            N/A
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 block w-14 truncate">{member.name}</span>
                      <span className="text-[9px] text-[#666] block w-14 truncate">{member.character}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* More Like This */}
            {similar.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bebas text-xl tracking-wider text-white mb-3">MORE LIKE THIS</h3>
                <div className="grid grid-cols-3 gap-2">
                  {similar.slice(0, 9).map((s) => (
                    <div
                      key={s.id}
                      className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#1a1a1a] cursor-pointer movie-card-hover"
                      onClick={() => setCurrentItem(s)}
                    >
                      {s.poster_path ? (
                        <img
                          src={`${IMAGE_BASE}w342${s.poster_path}`}
                          alt={s.title || s.name || ''}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                          No Image
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// My List Section
function MyListSection({
  items,
  onPlay,
  myListIds,
  onToggleList,
}: {
  items: MovieItem[];
  onPlay: (item: MovieItem) => void;
  myListIds: Set<number>;
  onToggleList: (item: MovieItem) => void;
}) {
  if (items.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between px-4 md:px-12 mb-4">
        <h2 className="font-bebas text-2xl md:text-3xl tracking-wider text-white">
          MY LIST
        </h2>
        <span className="text-xs text-[#888] font-mono-label">{items.length} ITEMS</span>
      </div>
      <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-12 pb-2">
        {items.map((item) => (
          <div
            key={`mylist-${item.id}`}
            className="flex-shrink-0 w-[140px] md:w-[180px] movie-card-hover relative cursor-pointer"
          >
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900">
              {item.poster_path ? (
                <img
                  src={`${IMAGE_BASE}w342${item.poster_path}`}
                  alt={item.title || item.name || ''}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                  No Image
                </div>
              )}
              {/* Overlay with play + remove */}
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                <button
                  onClick={() => onPlay(item)}
                  className="w-12 h-12 rounded-full bg-[#E3001B] flex items-center justify-center hover:bg-[#ff1a2f] transition-colors"
                  aria-label={`Play ${item.title || item.name}`}
                >
                  <PlayIcon size={24} />
                </button>
                <button
                  onClick={() => onToggleList(item)}
                  className="flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-xs text-white hover:bg-[#E3001B]/30 transition-colors"
                  aria-label="Remove from list"
                >
                  <TrashIcon size={12} /> REMOVE
                </button>
              </div>
            </div>
            <div className="mt-2 px-1">
              <h3 className="text-xs md:text-sm text-white truncate font-medium">{item.title || item.name}</h3>
              <span className="text-[10px] text-[#888] uppercase">
                {item.media_type === 'tv' ? 'TV' : 'Movie'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// Continue Watching Row
function ContinueWatchingRow({
  items,
  onPlay,
  myListIds,
  onToggleList,
}: {
  items: MovieItem[];
  onPlay: (item: MovieItem) => void;
  myListIds: Set<number>;
  onToggleList: (item: MovieItem) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  return (
    <section className="mb-8">
      <h2 className="font-bebas text-2xl md:text-3xl tracking-wider text-white mb-4 px-4 md:px-12">
        CONTINUE WATCHING
      </h2>
      <div className="relative group">
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-12 pb-2"
        >
          {items.map((item) => {
            const title = item.title || item.name || 'Unknown';
            const backdropUrl = item.backdrop_path
              ? `${IMAGE_BASE}w500${item.backdrop_path}`
              : '';
            const progress = Math.floor(Math.random() * 80) + 10;

            return (
              <div
                key={`continue-${item.id}`}
                className="flex-shrink-0 w-[240px] md:w-[300px] cursor-pointer movie-card-hover"
                onClick={() => onPlay(item)}
              >
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-900">
                  {backdropUrl ? (
                    <img src={backdropUrl} alt={title} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      No Image
                    </div>
                  )}
                  {/* Progress bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                    <div
                      className="h-full bg-[#E3001B]"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-white truncate">{title}</span>
                  <span className="text-[10px] text-[#888]">{progress}% watched</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Main Page Component
export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [heroItems, setHeroItems] = useState<MovieItem[]>([]);
  const [trending, setTrending] = useState<MovieItem[]>([]);
  const [popularMovies, setPopularMovies] = useState<MovieItem[]>([]);
  const [topRated, setTopRated] = useState<MovieItem[]>([]);
  const [nowAiring, setNowAiring] = useState<MovieItem[]>([]);
  const [comingSoon, setComingSoon] = useState<MovieItem[]>([]);
  const [onTheAir, setOnTheAir] = useState<MovieItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MovieItem[]>([]);
  const [activeGenre, setActiveGenre] = useState('ALL');
  const [genreItems, setGenreItems] = useState<MovieItem[]>([]);
  const [myListItems, setMyListItems] = useState<MovieItem[]>([]);
  const [detailItem, setDetailItem] = useState<MovieItem | null>(null);
  const [detailCast, setDetailCast] = useState<CastMember[]>([]);
  const [detailSimilar, setDetailSimilar] = useState<MovieItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<MovieItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Track scroll for transparent header
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on tab change
  const handleTabClick = (tab: TabType) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (tab === 'search') {
      setTimeout(() => {
        document.getElementById('search-input')?.focus();
      }, 100);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load my list from localStorage on mount
  useEffect(() => {
    setMyListItems(loadMyList());
  }, []);

  // My list IDs set (for quick lookup)
  const myListIds = new Set(myListItems.map(i => i.id));

  // Fetch data on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [trendingDay, trendingWeek, popular, topRatedRes, airingToday, upcoming, onTheAirRes] = await Promise.all([
          fetchTMDB('/trending/all/day'),
          fetchTMDB('/trending/all/week'),
          fetchTMDB('/movie/popular'),
          fetchTMDB('/movie/top_rated'),
          fetchTMDB('/tv/airing_today'),
          fetchTMDB('/movie/upcoming'),
          fetchTMDB('/tv/on_the_air'),
        ]);

        setHeroItems(trendingDay.results?.slice(0, 8) || []);
        setTrending(trendingWeek.results || []);
        setPopularMovies(popular.results || []);
        setTopRated(topRatedRes.results || []);
        setNowAiring(airingToday.results || []);
        setComingSoon(upcoming.results || []);
        setOnTheAir(onTheAirRes.results || []);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Search effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const data = await fetchTMDB(`/search/multi?query=${encodeURIComponent(searchQuery)}`);
        setSearchResults(
          (data.results || []).filter(
            (r: MovieItem) => r.media_type === 'movie' || r.media_type === 'tv'
          )
        );
      } catch (err) {
        console.error('Search failed:', err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Genre filter effect
  useEffect(() => {
    if (activeGenre === 'ALL') {
      setGenreItems([]);
      return;
    }

    const genreId = GENRE_ID_MAP[activeGenre];
    if (!genreId) return;

    async function loadGenre() {
      try {
        const [movieData, tvData] = await Promise.all([
          fetchTMDB(`/discover/movie?with_genres=${genreId}`),
          fetchTMDB(`/discover/tv?with_genres=${genreId}`),
        ]);

        const movies = (movieData.results || []).map((m: MovieItem) => ({ ...m, media_type: 'movie' }));
        const tvs = (tvData.results || []).map((t: MovieItem) => ({ ...t, media_type: 'tv' }));
        const combined = [...movies, ...tvs].sort(
          (a: MovieItem, b: MovieItem) => (b.popularity || 0) - (a.popularity || 0)
        );
        setGenreItems(combined);
      } catch (err) {
        console.error('Genre fetch failed:', err);
      }
    }

    loadGenre();
  }, [activeGenre]);

  const handlePlay = useCallback(async (item: MovieItem) => {
    setDetailItem(item);
    setDetailCast([]);
    setDetailSimilar([]);

    // Add to continue watching
    setContinueWatching((prev) => {
      const filtered = prev.filter((i) => i.id !== item.id);
      return [item, ...filtered].slice(0, 10);
    });

    // Fetch credits + similar in parallel
    try {
      const mediaType = item.media_type || 'movie';
      const [creditsData, similarData] = await Promise.all([
        fetchTMDB(`/${mediaType}/${item.id}/credits`),
        fetchTMDB(`/${mediaType}/${item.id}/similar`),
      ]);
      setDetailCast(creditsData.cast || []);
      setDetailSimilar(similarData.results || []);
    } catch (err) {
      console.error('Detail fetch failed:', err);
    }
  }, []);

  const handleToggleList = useCallback((item: MovieItem) => {
    setMyListItems((prev) => {
      const exists = prev.find(i => i.id === item.id);
      let next: MovieItem[];
      if (exists) {
        next = prev.filter(i => i.id !== item.id);
      } else {
        next = [...prev, item];
      }
      saveMyList(next);
      return next;
    });
  }, []);

  // Filter items based on active tab
  const getFilteredItems = useCallback(
    (items: MovieItem[]) => {
      if (activeTab === 'movies') return items.filter((i) => i.media_type === 'movie');
      if (activeTab === 'tvshows') return items.filter((i) => i.media_type === 'tv');
      return items;
    },
    [activeTab]
  );

  // Get hero items based on tab
  const getHeroItems = useCallback(() => {
    if (activeTab === 'movies') return heroItems.filter((i) => i.media_type === 'movie');
    if (activeTab === 'tvshows') return heroItems.filter((i) => i.media_type === 'tv');
    return heroItems;
  }, [heroItems, activeTab]);

  // Determine which content sections to show based on tab
  const showMovies = activeTab === 'home' || activeTab === 'movies';
  const showTV = activeTab === 'home' || activeTab === 'tvshows';
  const isMyListTab = activeTab === 'mylist';

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'bg-black/95 backdrop-blur-lg shadow-lg shadow-black/30' : 'bg-transparent'
      }`}>
        <div className="flex items-center justify-between px-4 md:px-12 h-16">
          {/* Logo */}
          <div
            className="flex items-center gap-1 cursor-pointer"
            onClick={() => handleTabClick('home')}
          >
            <span className="font-bebas text-3xl md:text-4xl tracking-wider text-white">
              MEGA
            </span>
            <span className="font-bebas text-3xl md:text-4xl tracking-wider text-white">
              SPACE-Z
            </span>
            <span className="text-[#E3001B] text-xl leading-none">●</span>
          </div>

          {/* Nav tabs - desktop */}
          <div className="hidden md:flex items-center gap-8">
            {(['HOME', 'MOVIES', 'TV SHOWS', 'MY LIST', 'SEARCH'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabClick(tab.toLowerCase().replace(' ', '') as TabType)}
                className={`text-sm transition-colors duration-200 font-medium active:scale-95 ${
                  activeTab === tab.toLowerCase().replace(' ', '')
                    ? 'text-white'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Hamburger menu button - mobile */}
          <button
            className="md:hidden flex flex-col items-center justify-center w-10 h-10 gap-1.5"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>

        {/* Mobile menu dropdown */}
        <div className={`md:hidden transition-all duration-300 overflow-hidden ${
          mobileMenuOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="bg-black/95 backdrop-blur-lg border-t border-white/10 px-4 py-2">
            {(['HOME', 'MOVIES', 'TV SHOWS', 'MY LIST', 'SEARCH'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabClick(tab.toLowerCase().replace(' ', '') as TabType)}
                className={`block w-full text-left py-3 px-4 rounded-lg text-sm transition-colors duration-200 font-medium ${
                  activeTab === tab.toLowerCase().replace(' ', '')
                    ? 'text-white bg-white/10'
                    : 'text-[#888] hover:text-white hover:bg-white/5'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero Banner — full screen, behind the header */}
      {!isMyListTab && !isSearchFocused && !searchQuery && (
        <HeroBanner
          items={getHeroItems()}
          onPlay={handlePlay}
          myListIds={myListIds}
          onToggleList={handleToggleList}
        />
      )}

      {/* Main content */}
      <main className={!isMyListTab && !isSearchFocused && !searchQuery ? '-mt-16' : 'pt-16'}>
        {/* My List Tab — full page */}
        {isMyListTab ? (
          <div className="mt-6">
            <div className="px-4 md:px-12 mb-6">
              <h1 className="font-bebas text-4xl md:text-5xl tracking-wider text-white mb-2">MY LIST</h1>
              <p className="text-sm text-[#888]">{myListItems.length} items saved</p>
            </div>
            {myListItems.length === 0 ? (
              <div className="px-4 md:px-12 py-20 text-center">
                <p className="text-[#888] text-lg mb-2">Your list is empty</p>
                <p className="text-[#666] text-sm">Add movies and TV shows to your list by clicking the + button</p>
              </div>
            ) : (
              <div className="px-4 md:px-12">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                  {myListItems.map((item) => (
                    <div
                      key={`mylist-page-${item.id}`}
                      className="movie-card-hover relative cursor-pointer"
                      onMouseEnter={() => {}}
                    >
                      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900">
                        {item.poster_path ? (
                          <img
                            src={`${IMAGE_BASE}w342${item.poster_path}`}
                            alt={item.title || item.name || ''}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onClick={() => handlePlay(item)}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs"
                            onClick={() => handlePlay(item)}
                          >
                            No Image
                          </div>
                        )}
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <h3 className="text-xs text-white truncate font-medium flex-1 mr-1">
                          {item.title || item.name}
                        </h3>
                        <button
                          onClick={() => handleToggleList(item)}
                          className="text-[#888] hover:text-[#E3001B] transition-colors flex-shrink-0"
                          aria-label="Remove from list"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Search bar + Genre filter */}
            <div className="sticky top-16 z-40 bg-black/90 backdrop-blur-md py-4 border-b border-white/5">
              <div className="px-4 md:px-12">
                {/* Search input */}
                <div className="relative mb-4">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                    <SearchIcon size={18} />
                  </div>
                  <input
                    id="search-input"
                    type="text"
                    placeholder="Search movies and TV shows"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    className="w-full bg-white/10 text-white placeholder-gray-500 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#E3001B] transition-all"
                  />
                </div>

                {/* Genre filter */}
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                  {GENRE_FILTERS.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => setActiveGenre(genre)}
                      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                        activeGenre === genre
                          ? 'bg-[#E3001B] text-white'
                          : 'bg-white/10 text-[#888] hover:bg-white/20 hover:text-white'
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Content sections */}
            <div className="mt-6">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="w-8 h-8 border-2 border-[#E3001B] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : searchQuery ? (
                /* Search Results */
                <section className="mb-8">
                  <h2 className="font-bebas text-2xl md:text-3xl tracking-wider text-white mb-4 px-4 md:px-12">
                    SEARCH RESULTS
                  </h2>
                  {searchResults.length === 0 ? (
                    <p className="text-[#888] px-4 md:px-12">No results found for &quot;{searchQuery}&quot;</p>
                  ) : (
                    <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-12 pb-2">
                      {searchResults.map((item, index) => (
                        <MovieCard
                          key={`${item.id}-${item.media_type}-${index}`}
                          item={item}
                          onPlay={handlePlay}
                          isInList={myListIds.has(item.id)}
                          onToggleList={handleToggleList}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                <>
                  {/* Continue Watching */}
                  <ContinueWatchingRow
                    items={continueWatching}
                    onPlay={handlePlay}
                    myListIds={myListIds}
                    onToggleList={handleToggleList}
                  />

                  {/* Genre filtered items */}
                  {activeGenre !== 'ALL' && genreItems.length > 0 && (
                    <ContentRow
                      title={`${activeGenre} ${activeTab === 'tvshows' ? 'TV SHOWS' : activeTab === 'movies' ? 'MOVIES' : 'MOVIES & TV'}`}
                      items={getFilteredItems(genreItems)}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}

                  {/* Trending Now — filtered by tab */}
                  {getFilteredItems(trending).length > 0 && (
                    <ContentRow
                      title={`TRENDING ${activeTab === 'tvshows' ? 'TV SHOWS' : activeTab === 'movies' ? 'MOVIES' : 'NOW'}`}
                      items={getFilteredItems(trending)}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}

                  {/* Popular Movies */}
                  {showMovies && (
                    <ContentRow
                      title="POPULAR MOVIES"
                      items={popularMovies}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}

                  {/* Top Rated */}
                  {showMovies && (
                    <ContentRow
                      title="TOP RATED MOVIES"
                      items={topRated}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}

                  {/* Now Airing TV */}
                  {showTV && (
                    <ContentRow
                      title="NOW AIRING"
                      items={[...nowAiring, ...onTheAir]}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}

                  {/* Top Rated TV */}
                  {showTV && (
                    <ContentRow
                      title="TOP RATED TV"
                      items={topRated.filter(i => i.media_type === 'tv')}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}

                  {/* Coming Soon */}
                  {showMovies && (
                    <ContentRow
                      title="COMING SOON"
                      items={comingSoon}
                      onPlay={handlePlay}
                      myListIds={myListIds}
                      onToggleList={handleToggleList}
                    />
                  )}
                </>
              )}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/10 py-8 px-4 md:px-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-[#888] hover:text-[#E3001B] transition-colors duration-200"
              aria-label="Twitter"
            >
              <TwitterIcon />
            </a>
            <a
              href="#"
              className="text-[#888] hover:text-[#E3001B] transition-colors duration-200"
              aria-label="GitHub"
            >
              <GitHubIcon />
            </a>
            <a
              href="#"
              className="text-[#888] hover:text-[#E3001B] transition-colors duration-200"
              aria-label="Discord"
            >
              <DiscordIcon />
            </a>
          </div>
          <p className="text-[#888] text-xs font-mono-label">
            MEGA SPACE-Z &copy; {new Date().getFullYear()} — Stream Anything. Fear Nothing.
          </p>
        </div>
      </footer>

      {/* Detail Modal */}
      {detailItem && (
        <DetailModal
          item={detailItem}
          cast={detailCast}
          similar={detailSimilar}
          onClose={() => setDetailItem(null)}
          myListIds={myListIds}
          onToggleList={handleToggleList}
        />
      )}
    </div>
  );
}

// Trending Card Component (reused from before)
function TrendingCard({
  item,
  onPlay,
  isInList,
  onToggleList,
}: {
  item: MovieItem;
  onPlay: (item: MovieItem) => void;
  isInList: boolean;
  onToggleList: (item: MovieItem) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const title = item.title || item.name || 'Unknown';
  const posterUrl = item.poster_path
    ? `${IMAGE_BASE}w342${item.poster_path}`
    : '/placeholder-poster.svg';

  return (
    <div
      className="flex-shrink-0 w-[140px] md:w-[180px] movie-card-hover relative cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900">
        <img
          src={posterUrl}
          alt={title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {/* Hover overlay with full info */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex flex-col justify-end p-3 transition-opacity duration-200"
          style={{ opacity: isHovered ? 1 : 0 }}
        >
          <h3 className="text-sm font-medium text-white truncate">{title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-[#888] uppercase">
              {item.media_type === 'tv' ? 'TV' : 'Movie'}
            </span>
            {item.vote_average > 0 && (
              <span className="text-[10px] text-[#888]">
                {Math.round(item.vote_average * 10)}%
              </span>
            )}
          </div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPlay(item);
              }}
              className="flex items-center gap-1 px-3 py-1 bg-[#E3001B] rounded text-xs font-medium hover:bg-[#ff1a2f] transition-colors"
            >
              <PlayIcon size={12} /> PLAY
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleList(item);
              }}
              className="flex items-center gap-1 px-3 py-1 bg-white/20 rounded text-xs font-medium hover:bg-white/30 transition-colors"
            >
              LIST
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
