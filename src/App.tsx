import { useState, useCallback, useRef, useEffect } from 'react';
import { bookPages, chapters } from './data/bookData';
import type { BookPage } from './data/bookData';
import { playPageFlipSound, playOpenBookSound } from './utils/sound';

function App() {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const totalPages = bookPages.length;
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const goToPage = useCallback((page: number) => {
    if (isFlipping || page < 0 || page >= totalPages || page === currentPage) return;
    setFlipDirection(page > currentPage ? 'next' : 'prev');
    setIsFlipping(true);

    if (soundEnabled) {
      if (currentPage === 0 && page === 1) {
        playOpenBookSound();
      } else {
        playPageFlipSound();
      }
    }

    setTimeout(() => {
      setCurrentPage(page);
      setIsFlipping(false);
    }, 600);
  }, [currentPage, isFlipping, totalPages, soundEnabled]);

  const nextPage = useCallback(() => {
    if (currentPage < totalPages - 1) goToPage(currentPage + 1);
  }, [currentPage, totalPages, goToPage]);

  const prevPage = useCallback(() => {
    if (currentPage > 0) goToPage(currentPage - 1);
  }, [currentPage, goToPage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') nextPage();
      if (e.key === 'ArrowRight') prevPage();
      if (e.key === 'Escape') setShowThumbnails(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextPage, prevPage]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextPage();
      else prevPage();
    }
  };

  const page = bookPages[currentPage];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex flex-col items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden" dir="rtl">
      {/* Ambient background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-900/15 rounded-full blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-950/10 rounded-full blur-[200px]" />
      </div>

      {/* Sound Toggle Button */}
      <button
        onClick={() => setSoundEnabled(!soundEnabled)}
        className="fixed top-3 left-3 sm:top-5 sm:left-5 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gray-800/80 backdrop-blur-sm border border-gray-700/50 flex items-center justify-center text-gray-400 hover:text-amber-400 hover:border-amber-500/30 transition-all duration-300 group"
        title={soundEnabled ? 'إيقاف الصوت' : 'تشغيل الصوت'}
      >
        {soundEnabled ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.536 8.464a5 5 0 010 7.072M17.95 6.05a8 8 0 010 11.9M6.5 8.788V15.212a1 1 0 00.553.894l4.553 2.277A1 1 0 0013 17.618V6.382a1 1 0 00-1.394-.894L7.053 7.764A1 1 0 006.5 8.788z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.636 18.364a9 9 0 010-12.728M18.364 5.636l-12.728 12.728M6.5 8.788V15.212a1 1 0 00.553.894l4.553 2.277A1 1 0 0013 17.618V6.382a1 1 0 00-1.394-.894L7.053 7.764A1 1 0 006.5 8.788z" />
          </svg>
        )}
      </button>

      {/* Book Container */}
      <div
        className="relative w-full max-w-2xl mx-auto"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Book Shadow */}
        <div className="absolute -inset-4 bg-black/40 rounded-2xl blur-2xl" />

        {/* Book Spine Effect */}
        <div className="absolute top-0 bottom-0 right-0 w-3 sm:w-4 bg-gradient-to-l from-amber-900/20 to-transparent z-10 pointer-events-none rounded-r-xl" />

        {/* Book Body */}
        <div className={`relative bg-gradient-to-br from-gray-900 to-gray-950 rounded-xl overflow-hidden shadow-2xl border border-gray-800/50
          ${isFlipping && flipDirection === 'next' ? 'animate-flip-next' : ''}
          ${isFlipping && flipDirection === 'prev' ? 'animate-flip-prev' : ''}
        `}>
          {/* Page Content */}
          <div className="min-h-[70vh] sm:min-h-[75vh] md:min-h-[80vh] flex flex-col overflow-y-auto">
            {renderPage(page, (p: number) => goToPage(p))}
          </div>

          {/* Page Number & Navigation */}
          {page.type !== 'cover' && page.type !== 'back-cover' && (
            <div className="border-t border-gray-800/50 px-4 sm:px-6 py-3 flex items-center justify-between bg-gray-950/50">
              <button
                onClick={prevPage}
                disabled={currentPage === 0}
                className="flex items-center gap-1.5 text-amber-400/70 hover:text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm group"
              >
                <span className="group-hover:translate-x-1 transition-transform">→</span>
                <span className="hidden sm:inline">السابق</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="text-gray-500 text-xs sm:text-sm font-[Tajawal]">
                  {currentPage} / {totalPages - 1}
                </span>
                <button
                  onClick={() => setShowThumbnails(!showThumbnails)}
                  className="text-gray-500 hover:text-amber-400 transition-colors p-1"
                  title="فهرس الكتاب"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </button>
              </div>

              <button
                onClick={nextPage}
                disabled={currentPage === totalPages - 1}
                className="flex items-center gap-1.5 text-amber-400/70 hover:text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm group"
              >
                <span className="hidden sm:inline">التالي</span>
                <span className="group-hover:-translate-x-1 transition-transform">←</span>
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-3 w-full h-1.5 bg-gray-800/80 rounded-full overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-l from-amber-400 via-amber-500 to-amber-700 rounded-full transition-all duration-700 ease-out relative"
            style={{ width: `${(currentPage / (totalPages - 1)) * 100}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent rounded-full" />
          </div>
        </div>

        {/* Page indicator dots for mobile */}
        <div className="mt-2 flex items-center justify-center gap-1">
          <span className="text-[10px] text-gray-600 font-[Tajawal]">
            صفحة {currentPage} من {totalPages - 1}
          </span>
        </div>
      </div>

      {/* Thumbnails / TOC Overlay */}
      {showThumbnails && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4" onClick={() => setShowThumbnails(false)}>
          <div className="bg-gradient-to-b from-gray-900 to-gray-950 rounded-2xl border border-gray-700/50 p-5 sm:p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl sm:text-2xl font-bold text-amber-400 font-[Amiri]">فهرس الكتاب</h3>
              <button onClick={() => setShowThumbnails(false)} className="text-gray-400 hover:text-white transition-colors p-1">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-1">
              {/* Cover */}
              <button onClick={() => { goToPage(0); setShowThumbnails(false); }}
                className={`w-full text-right p-3 rounded-lg transition-all flex justify-between items-center ${currentPage === 0 ? 'bg-amber-500/10 text-amber-400' : 'hover:bg-gray-800/60 text-gray-300 hover:text-amber-400'}`}>
                <span className="text-xs text-gray-500 bg-gray-800/50 px-2 py-0.5 rounded">0</span>
                <span className="font-[Tajawal] font-medium">🔮 الغلاف</span>
              </button>

              {/* Introduction */}
              <button onClick={() => { goToPage(3); setShowThumbnails(false); }}
                className={`w-full text-right p-3 rounded-lg transition-all flex justify-between items-center ${currentPage === 3 ? 'bg-amber-500/10 text-amber-400' : 'hover:bg-gray-800/60 text-gray-300 hover:text-amber-400'}`}>
                <span className="text-xs text-gray-500 bg-gray-800/50 px-2 py-0.5 rounded">3</span>
                <span className="font-[Tajawal] font-medium">📜 المقدمة</span>
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 py-2">
                <div className="flex-1 h-px bg-gray-800" />
                <span className="text-[10px] text-gray-600 font-[Tajawal]">الفصول</span>
                <div className="flex-1 h-px bg-gray-800" />
              </div>

              {/* Chapters */}
              {chapters.map((ch) => {
                const chapterPageIndex = ch.page - 1;
                const isActive = currentPage >= chapterPageIndex && currentPage < (chapters[ch.number]?.page ? chapters[ch.number].page - 1 : totalPages);
                return (
                  <button
                    key={ch.number}
                    onClick={() => { goToPage(chapterPageIndex); setShowThumbnails(false); }}
                    className={`w-full text-right p-3 rounded-lg transition-all flex justify-between items-center gap-2 ${isActive ? 'bg-amber-500/10 text-amber-400 border-r-2 border-amber-500' : 'hover:bg-gray-800/60 text-gray-300 hover:text-amber-400'}`}
                  >
                    <span className="text-xs text-gray-500 bg-gray-800/50 px-2 py-0.5 rounded shrink-0">{chapterPageIndex}</span>
                    <span className="font-[Tajawal] text-sm sm:text-base">
                      <span className="text-amber-600/80 font-bold ml-1">{ch.number}.</span>
                      {ch.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes flipNext {
          0% { transform: perspective(1500px) rotateY(0deg) scale(1); opacity: 1; }
          30% { transform: perspective(1500px) rotateY(-12deg) scale(0.96); opacity: 0.8; }
          60% { transform: perspective(1500px) rotateY(-4deg) scale(0.98); opacity: 0.9; }
          100% { transform: perspective(1500px) rotateY(0deg) scale(1); opacity: 1; }
        }
        @keyframes flipPrev {
          0% { transform: perspective(1500px) rotateY(0deg) scale(1); opacity: 1; }
          30% { transform: perspective(1500px) rotateY(12deg) scale(0.96); opacity: 0.8; }
          60% { transform: perspective(1500px) rotateY(4deg) scale(0.98); opacity: 0.9; }
          100% { transform: perspective(1500px) rotateY(0deg) scale(1); opacity: 1; }
        }
        .animate-flip-next { animation: flipNext 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
        .animate-flip-prev { animation: flipPrev 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
      `}</style>
    </div>
  );
}

function renderPage(page: BookPage, goToPage: (p: number) => void) {
  switch (page.type) {
    case 'cover':
      return <CoverPage page={page} onStart={() => goToPage(1)} />;
    case 'dedication':
      return <DedicationPage page={page} />;
    case 'toc':
      return <TOCPage goToPage={goToPage} />;
    case 'intro':
      return <IntroPage page={page} />;
    case 'chapter-title':
      return <ChapterTitlePage page={page} />;
    case 'content':
      return <ContentPage page={page} />;
    case 'back-cover':
      return <BackCoverPage page={page} goToPage={goToPage} />;
    default:
      return null;
  }
}

function CoverPage({ page, onStart }: { page: BookPage; onStart: () => void }) {
  return (
    <div className="relative flex-1 flex flex-col items-center justify-center overflow-hidden">
      {/* Cover Image Background */}
      <div className="absolute inset-0">
        <img src="/images/cover.jpg" alt="cover" className="w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
      </div>

      {/* Decorative Border */}
      <div className="absolute inset-3 sm:inset-6 border border-amber-500/30 rounded-lg" />
      <div className="absolute inset-5 sm:inset-8 border border-amber-500/15 rounded-lg" />

      {/* Corner Decorations */}
      {['top-3 right-3 sm:top-6 sm:right-6', 'top-3 left-3 sm:top-6 sm:left-6 -scale-x-100', 'bottom-3 right-3 sm:bottom-6 sm:right-6 -scale-y-100', 'bottom-3 left-3 sm:bottom-6 sm:left-6 -scale-x-100 -scale-y-100'].map((pos, i) => (
        <div key={i} className={`absolute ${pos} text-amber-500/40 text-2xl sm:text-3xl`}>❧</div>
      ))}

      <div className="relative z-10 text-center px-6 py-12">
        {/* Eye Symbol */}
        <div className="mb-6 sm:mb-8">
          <div className="w-20 h-20 sm:w-28 sm:h-28 mx-auto relative">
            <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-xl animate-pulse" />
            <div className="relative w-full h-full flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="50" r="35" fill="none" stroke="url(#goldGrad)" strokeWidth="1.5" />
                <circle cx="50" cy="50" r="25" fill="none" stroke="url(#goldGrad)" strokeWidth="1" />
                <path d="M15 50 Q50 20 85 50 Q50 80 15 50Z" fill="none" stroke="url(#goldGrad)" strokeWidth="2" />
                <circle cx="50" cy="50" r="10" fill="url(#goldGrad)" opacity="0.6" />
                <circle cx="50" cy="50" r="4" fill="#1a1a2e" />
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
                  <line
                    key={angle}
                    x1={50 + 38 * Math.cos((angle * Math.PI) / 180)}
                    y1={50 + 38 * Math.sin((angle * Math.PI) / 180)}
                    x2={50 + 45 * Math.cos((angle * Math.PI) / 180)}
                    y2={50 + 45 * Math.sin((angle * Math.PI) / 180)}
                    stroke="#d4a036"
                    strokeWidth="1"
                    opacity="0.5"
                  />
                ))}
                <defs>
                  <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f6d365" />
                    <stop offset="100%" stopColor="#d4a036" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold mb-3 sm:mb-4 font-[Amiri] bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 bg-clip-text text-transparent leading-tight">
          {page.title}
        </h1>

        {/* Divider */}
        <div className="flex items-center justify-center gap-3 mb-4 sm:mb-6">
          <div className="w-12 sm:w-20 h-px bg-gradient-to-l from-amber-500 to-transparent" />
          <div className="text-amber-500 text-lg">◆</div>
          <div className="w-12 sm:w-20 h-px bg-gradient-to-r from-amber-500 to-transparent" />
        </div>

        {/* Subtitle */}
        <p className="text-sm sm:text-lg md:text-xl text-amber-200/70 font-[Tajawal] font-light max-w-sm mx-auto leading-relaxed">
          {page.subtitle}
        </p>

        {/* Chapter count badge */}
        <div className="mt-4 inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5">
          <span className="text-amber-400/80 text-xs font-[Tajawal]">٢٥ فصلاً</span>
          <span className="text-amber-500/30">|</span>
          <span className="text-amber-400/80 text-xs font-[Tajawal]">+١٢٠ صفحة</span>
        </div>

        {/* Start Button */}
        <div className="mt-6 sm:mt-10">
          <button
            onClick={onStart}
            className="px-8 sm:px-12 py-3 sm:py-4 bg-gradient-to-l from-amber-600 to-amber-800 text-white rounded-lg font-[Tajawal] text-base sm:text-lg hover:from-amber-500 hover:to-amber-700 transition-all duration-300 shadow-lg shadow-amber-900/30 hover:shadow-amber-700/40 hover:scale-105 active:scale-95"
          >
            ابدأ القراءة
          </button>
        </div>
      </div>
    </div>
  );
}

function DedicationPage({ page }: { page: BookPage }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 md:p-16 relative">
      <div className="absolute inset-0 opacity-10">
        <img src="/images/chapter-bg.jpg" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="relative z-10 text-center max-w-lg">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-16 h-px bg-gradient-to-l from-amber-500/50 to-transparent" />
          <span className="text-amber-500/60 text-sm font-[Amiri]">❦</span>
          <div className="w-16 h-px bg-gradient-to-r from-amber-500/50 to-transparent" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-amber-400 mb-8 font-[Amiri]">{page.title}</h2>
        <div className="text-gray-300 text-base sm:text-lg leading-loose font-[Tajawal] font-light whitespace-pre-line">
          {page.content}
        </div>
        <div className="flex items-center justify-center gap-3 mt-8">
          <div className="w-16 h-px bg-gradient-to-l from-amber-500/50 to-transparent" />
          <span className="text-amber-500/60 text-sm font-[Amiri]">❦</span>
          <div className="w-16 h-px bg-gradient-to-r from-amber-500/50 to-transparent" />
        </div>
      </div>
    </div>
  );
}

function TOCPage({ goToPage }: { goToPage: (p: number) => void }) {
  return (
    <div className="flex-1 flex flex-col p-4 sm:p-8 relative">
      <div className="absolute inset-0 opacity-10">
        <img src="/images/chapter-bg.jpg" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="relative z-10">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-amber-400 font-[Amiri] mb-2">فهرس المحتويات</h2>
          <div className="flex items-center justify-center gap-3">
            <div className="w-16 h-px bg-gradient-to-l from-amber-500/50 to-transparent" />
            <span className="text-amber-500/40">◆</span>
            <div className="w-16 h-px bg-gradient-to-r from-amber-500/50 to-transparent" />
          </div>
        </div>

        <div className="space-y-0.5">
          <button onClick={() => goToPage(3)} className="w-full group flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-amber-500/5 transition-colors">
            <span className="text-amber-500/60 text-xs font-mono w-6 text-center shrink-0">3</span>
            <span className="flex-1 border-b border-dotted border-gray-700/50 group-hover:border-amber-500/30" />
            <span className="text-gray-300 group-hover:text-amber-400 font-[Tajawal] text-sm sm:text-base transition-colors">المقدمة</span>
          </button>
          {chapters.map((ch) => (
            <button key={ch.number} onClick={() => goToPage(ch.page - 1)} className="w-full group flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-amber-500/5 transition-colors">
              <span className="text-amber-500/60 text-xs font-mono w-6 text-center shrink-0">{ch.page - 1}</span>
              <span className="flex-1 border-b border-dotted border-gray-700/50 group-hover:border-amber-500/30" />
              <span className="text-gray-300 group-hover:text-amber-400 font-[Tajawal] text-sm sm:text-base transition-colors text-right">
                <span className="text-amber-600/80 ml-1 font-bold">{ch.number}.</span>{ch.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function IntroPage({ page }: { page: BookPage }) {
  return (
    <div className="flex-1 flex flex-col p-5 sm:p-8 md:p-12 relative">
      <div className="absolute inset-0 opacity-[0.08]">
        <img src="/images/chapter-bg.jpg" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="relative z-10">
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-amber-400 font-[Amiri] mb-2">{page.title}</h2>
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-px bg-gradient-to-l from-amber-500/50 to-transparent" />
            <span className="text-amber-500/40">◆</span>
            <div className="w-12 h-px bg-gradient-to-r from-amber-500/50 to-transparent" />
          </div>
        </div>
        <div className="text-gray-300 text-sm sm:text-base leading-[2] sm:leading-[2.2] font-[Tajawal] font-light whitespace-pre-line text-justify">
          {page.content}
        </div>
      </div>
    </div>
  );
}

function ChapterTitlePage({ page }: { page: BookPage }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden">
      <div className="absolute inset-0">
        <img src="/images/chapter-bg.jpg" alt="" className="w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 via-gray-900/50 to-gray-900/80" />
      </div>

      {/* Geometric decoration */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]">
        <svg viewBox="0 0 400 400" className="w-80 h-80 sm:w-96 sm:h-96">
          <polygon points="200,40 360,200 200,360 40,200" fill="none" stroke="#d4a036" strokeWidth="1" />
          <polygon points="200,80 320,200 200,320 80,200" fill="none" stroke="#d4a036" strokeWidth="0.5" />
          <circle cx="200" cy="200" r="120" fill="none" stroke="#d4a036" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Chapter number ornament */}
      <div className="relative z-10 text-center">
        <div className="mb-6">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto border-2 border-amber-500/30 rounded-full flex items-center justify-center relative">
            <div className="absolute inset-0 bg-amber-500/5 rounded-full" />
            <div className="absolute -inset-2 border border-amber-500/10 rounded-full" />
            <span className="text-3xl sm:text-4xl font-bold text-amber-500/80 font-[Amiri]">{page.chapterNumber}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-16 sm:w-24 h-px bg-gradient-to-l from-amber-500/50 to-transparent" />
          <span className="text-amber-500/40 text-xs font-[Tajawal]">الفصل</span>
          <div className="w-16 sm:w-24 h-px bg-gradient-to-r from-amber-500/50 to-transparent" />
        </div>

        <h2 className="text-2xl sm:text-4xl font-bold text-amber-400 font-[Amiri] leading-relaxed max-w-md">
          {page.chapterTitle}
        </h2>

        <div className="flex items-center justify-center gap-3 mt-6">
          <div className="w-8 h-px bg-amber-500/30" />
          <span className="text-amber-500/30">❧</span>
          <div className="w-8 h-px bg-amber-500/30" />
        </div>
      </div>
    </div>
  );
}

function ContentPage({ page }: { page: BookPage }) {
  return (
    <div className="flex-1 flex flex-col p-5 sm:p-8 md:p-10 relative">
      <div className="absolute inset-0 opacity-5">
        <img src="/images/chapter-bg.jpg" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="relative z-10 flex-1">
        {/* Chapter header */}
        <div className="flex items-center gap-3 mb-4 sm:mb-6 pb-3 border-b border-gray-800/50">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500/50" />
            <span className="text-amber-500/50 text-xs font-[Tajawal]">الفصل {page.chapterNumber}</span>
          </div>
          <div className="flex-1" />
          <span className="text-gray-600 text-xs font-[Tajawal]">{page.chapterTitle}</span>
        </div>

        {/* Content */}
        <div className="text-gray-300 text-sm sm:text-[15px] leading-[2] sm:leading-[2.2] font-[Tajawal] font-light whitespace-pre-line text-justify">
          {page.content}
        </div>
      </div>
    </div>
  );
}

function BackCoverPage({ page, goToPage }: { page: BookPage; goToPage: (p: number) => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden">
      <div className="absolute inset-0">
        <img src="/images/cover.jpg" alt="" className="w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
      </div>

      {/* Decorative Border */}
      <div className="absolute inset-4 sm:inset-8 border border-amber-500/20 rounded-lg" />
      <div className="absolute inset-6 sm:inset-10 border border-amber-500/10 rounded-lg" />

      <div className="relative z-10 text-center max-w-md">
        {/* Eye Symbol */}
        <div className="mb-6 sm:mb-8">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto relative">
            <div className="absolute inset-0 bg-amber-500/10 rounded-full blur-xl" />
            <svg viewBox="0 0 100 100" className="w-full h-full relative">
              <path d="M15 50 Q50 20 85 50 Q50 80 15 50Z" fill="none" stroke="#d4a036" strokeWidth="2" opacity="0.5" />
              <circle cx="50" cy="50" r="10" fill="#d4a036" opacity="0.4" />
              <circle cx="50" cy="50" r="4" fill="#1a1a2e" />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-amber-400 mb-6 sm:mb-8 font-[Amiri]">{page.title}</h2>

        <div className="text-gray-400 text-sm sm:text-base leading-loose font-[Tajawal] font-light whitespace-pre-line mb-8 sm:mb-10">
          {page.content}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => goToPage(0)}
            className="px-5 sm:px-7 py-2 sm:py-3 border border-amber-500/30 text-amber-400 rounded-lg font-[Tajawal] hover:bg-amber-500/10 transition-all duration-300 text-sm sm:text-base"
          >
            العودة للغلاف
          </button>
          <button
            onClick={() => goToPage(2)}
            className="px-5 sm:px-7 py-2 sm:py-3 bg-amber-600/20 border border-amber-500/30 text-amber-400 rounded-lg font-[Tajawal] hover:bg-amber-500/20 transition-all duration-300 text-sm sm:text-base"
          >
            الفهرس
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
