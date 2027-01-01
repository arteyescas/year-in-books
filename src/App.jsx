import React, { useState, useEffect, useRef } from 'react';
import { X, Volume2, VolumeX, Search, Music } from 'lucide-react';

// --- MOCK DATA ---
const INITIAL_BOOKS = [
  { id: 1, title: 'THE LOVE LIE', author: 'MCCALLAN', color: 'bg-[#1e1f26]', text: 'text-gray-300', rating: 3, pages: 360, height: 280, width: 30, starsColor: 'text-pink-600', coverUrl: './covers/The_Love_Lie.jpeg', monthRead: 0 },
  { id: 2, title: 'BEATRIZ Y LOS CUERPOS CELESTES', author: 'ETXEBARRIA', color: 'bg-[#f8b15d]', text: 'text-gray-900', rating: 2, pages: 180, height: 190, width: 32, starsColor: 'text-gray-800', coverUrl: './covers/Beatriz_y_los_cuerpos_celestes.jpeg', monthRead: 1 },
  { id: 3, title: 'RELATOS LUMBUNG', author: 'BROWN', color: 'bg-[#f4cc5c]', text: 'text-gray-800', rating: 3, pages: 240, height: 220, width: 36, starsColor: 'text-gray-800', coverUrl: './covers/Relatos_Lumbung.jpeg', monthRead: 2 },
  { id: 4, title: 'ARDE JOSEFINA', author: 'REYES RETANA', color: 'bg-[#31565a]', text: 'text-white', rating: 3, pages: 260, height: 230, width: 38, starsColor: 'text-orange-400', coverUrl: './covers/Arde_Josefina.jpeg', monthRead: 2 },
  { id: 5, title: 'NO DEJAR QUE SE APAGUE EL FUEGO', author: 'TOEWS', color: 'bg-[#379a78]', text: 'text-white', rating: 3, pages: 260, height: 230, width: 34, starsColor: 'text-gray-900', coverUrl: './covers/Fight_Night.jpeg', label: 'La Tregua', monthRead: 4 },
  { id: 6, title: 'EL PENSAMIENTO ERÓTICO', author: 'TORRES', color: 'bg-[#e76d5f]', text: 'text-white', rating: 3, pages: 120, height: 160, width: 40, starsColor: 'text-white', coverUrl: './covers/Pensamiento_Erotico.jpeg', monthRead: 6 },
  { id: 7, title: 'LA CABEZA DE MI PADRE', author: 'MURILLO', color: 'bg-[#6c7a36]', text: 'text-white', rating: 4, pages: 120, height: 160, width: 28, starsColor: 'text-yellow-400', coverUrl: './covers/Cabeza_de_mi_Padre.jpeg', monthRead: 7 },
  { id: 8, title: 'ORBITAL', author: 'HARVEY', color: 'bg-[#314a2a]', text: 'text-white', rating: 3, pages: 300, height: 250, width: 30, starsColor: 'text-yellow-400', coverUrl: './covers/Orbital.jpeg', label: 'La Tregua', monthRead: 9 },
  { id: 9, title: 'PERSEPOLIS', author: 'SATRAPI', color: 'bg-[#1e1f26]', text: 'text-teal-400', rating: 4, pages: 120, height: 160, width: 36, starsColor: 'text-pink-600', coverUrl: './covers/PERSEPOLIS.jpeg', monthRead: 10 }
];

// --- GOOGLE SHEETS CONFIG ---
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTQFTbUB0Ftr_qrVYeFU21w5jNC0q77MYjhUGvf7xRpPgsX2FLPSI5h5kAdTDjSaZPlQiU3wHLiXRgZ/pub?gid=0&single=true&output=csv';

// --- WEATHER API CONFIG (Hermosillo, Sonora) ---
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast?latitude=29.073&longitude=-110.9559&current=weather_code&timezone=America%2FHermosillo';

// --- GITHUB PUBLIC ASSETS CONFIG ---
const GITHUB_PUBLIC_BASE = 'https://raw.githubusercontent.com/arteyescas/year-in-books/main/public';
const GITHUB_COVERS_BASE = `${GITHUB_PUBLIC_BASE}/covers`;

// Resolve relative paths, bare filenames, or GitHub blob/tree links to raw public cover URLs
const resolveCoverUrl = (rawUrl) => {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Convert GitHub web viewer URLs into raw image URLs
  if (/^https?:\/\/github\.com\//i.test(trimmed)) {
    return trimmed
      .replace(/^https?:\/\/github\.com\//i, 'https://raw.githubusercontent.com/')
      .replace(/\/(blob|tree)\//, '/');
  }

  // Keep other direct external URLs intact
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // Normalize "./covers/...", "/covers/...", "covers/...", or bare filenames
  const cleaned = trimmed
    .replace(/^\.?\//, '')
    .replace(/^public\//i, '')
    .replace(/^covers\//i, '');

  let encodedPath = cleaned;
  try {
    encodedPath = encodeURI(decodeURI(cleaned));
  } catch {
    encodedPath = cleaned;
  }

  return `${GITHUB_COVERS_BASE}/${encodedPath}`;
};

// --- UTILS ---
const PALETTE = [
  { bg: 'bg-[#e76d5f]', text: 'text-white', star: 'text-white' },
  { bg: 'bg-[#379a78]', text: 'text-white', star: 'text-yellow-300' },
  { bg: 'bg-[#f4cc5c]', text: 'text-gray-900', star: 'text-gray-900' },
  { bg: 'bg-[#31565a]', text: 'text-white', star: 'text-orange-400' },
  { bg: 'bg-[#1e1f26]', text: 'text-gray-300', star: 'text-pink-600' },
  { bg: 'bg-[#8944ab]', text: 'text-white', star: 'text-yellow-300' },
  { bg: 'bg-[#3ba6d8]', text: 'text-white', star: 'text-white' },
  { bg: 'bg-[#e90e63]', text: 'text-white', star: 'text-yellow-300' },
  { bg: 'bg-[#d6a25e]', text: 'text-gray-900', star: 'text-gray-900' },
  { bg: 'bg-[#1baab1]', text: 'text-white', star: 'text-yellow-200' },
  { bg: 'bg-[#1e1f26]', text: 'text-teal-400', star: 'text-pink-600' }
];

const getDeterminantColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
};

const toTitleCase = (str) => {
  if (!str) return '';
  return str
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const renderStars = (rating) => {
  const safeRating = Math.max(0, Math.min(5, rating || 0));
  return '★'.repeat(safeRating) + '☆'.repeat(5 - safeRating);
};

const parseWeatherCode = (code) => {
  if (code === undefined || code === null) return 'clear';
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code >= 51 && code <= 67) return 'rain';
  if (code >= 80 && code <= 82) return 'rain';
  if (code >= 95 && code <= 99) return 'thunderstorm';
  return 'clear';
};

// --- AUDIO UTILS ---
let audioCtx = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

// The melody notes for "Norwegian Wood" - The Beatles (A Murakami favorite)
const MURAKAMI_TUNE = [
  329.63, // E4
  293.66, // D4
  329.63, // E4
  293.66, // D4
  329.63, // E4
  246.94, // B3
  293.66, // D4
  261.63, // C4
  220.00  // A3
];

const playHoverNote = (index) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = MURAKAMI_TUNE[index % MURAKAMI_TUNE.length];
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = 'triangle';
  oscillator.frequency.value = freq;

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  const now = ctx.currentTime;
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

  oscillator.start(now);
  oscillator.stop(now + 1.5);
};

// --- 8-BIT MARIO-STYLE WEB AUDIO SYNTHESIZER ---
const MARIO_MELODY = [
  [659.25, 0.5], [659.25, 0.5], [0, 0.5], [659.25, 0.5],
  [0, 0.5], [523.25, 0.5], [659.25, 1.0],
  [783.99, 1.0], [0, 1.0], [392.00, 1.0], [0, 1.0],

  [523.25, 1.0], [0, 0.5], [392.00, 0.5], [0, 1.0], [329.63, 1.0],
  [0, 0.5], [440.00, 0.5], [0, 0.5], [493.88, 0.5], [0, 0.5], [466.16, 0.5], [440.00, 1.0],

  [392.00, 0.67], [659.25, 0.67], [783.99, 0.66], [880.00, 1.0],
  [698.46, 0.5], [783.99, 0.5], [0, 0.5], [659.25, 0.5],
  [0, 0.5], [523.25, 0.5], [587.33, 0.5], [493.88, 1.0], [0, 0.5]
];

const MARIO_BASS = [
  [293.66, 0.5], [293.66, 0.5], [0, 0.5], [293.66, 0.5],
  [0, 0.5], [293.66, 0.5], [293.66, 1.0],
  [196.00, 1.0], [0, 1.0], [196.00, 1.0], [0, 1.0],

  [196.00, 1.0], [0, 0.5], [164.81, 0.5], [0, 1.0], [130.81, 1.0],
  [0, 0.5], [174.61, 0.5], [0, 0.5], [196.00, 0.5], [0, 0.5], [185.00, 0.5], [174.61, 1.0],

  [130.81, 0.67], [196.00, 0.67], [261.63, 0.66], [174.61, 1.0],
  [220.00, 0.5], [196.00, 0.5], [0, 0.5], [164.81, 0.5],
  [0, 0.5], [130.81, 0.5], [146.83, 0.5], [196.00, 1.0], [0, 0.5]
];

const playSynthTone = (freq, startTime, duration, type = 'square', volume = 0.06) => {
  if (!audioCtx || freq <= 0) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.9);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
};

// --- GOOGLE SHEETS PARSER ---
const parseGoogleSheetCSV = (csvText) => {
  const lines = csvText.split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim().toLowerCase());
  const titleIdx = headers.findIndex(h => h === 'title');
  const authorIdx = headers.findIndex(h => h === 'author');
  const ratingIdx = headers.findIndex(h => h === 'rating');
  const pagesIdx = headers.findIndex(h => h === 'pages');
  const coverIdx = headers.findIndex(h => h === 'cover url' || h === 'cover');
  const labelIdx = headers.findIndex(h => h === 'label');

  // Custom Overrides & Timeline
  const heightIdx = headers.findIndex(h => h === 'height');
  const widthIdx = headers.findIndex(h => h === 'width');
  const colorIdx = headers.findIndex(h => h === 'color' || h === 'bg color');
  const textColorIdx = headers.findIndex(h => h === 'text color');
  const starsColorIdx = headers.findIndex(h => h === 'stars color' || h === 'star color');
  const dateIdx = headers.findIndex(h => h === 'date read' || h === 'date' || h === 'finished');

  if (titleIdx === -1) return [];

  const parsedBooks = [];
  let idCounter = 1;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const row = [];
    let current = '';
    let inQuotes = false;
    for (let char of line) {
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) {
        row.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    row.push(current);

    if (row.length > titleIdx && row[titleIdx]) {
      const title = row[titleIdx].replace(/"/g, '').trim();
      if (!title) continue;

      const author = authorIdx !== -1 && row[authorIdx] ? row[authorIdx].replace(/"/g, '').trim().toUpperCase() : 'UNKNOWN';
      const rating = ratingIdx !== -1 ? parseInt(row[ratingIdx], 10) : 0;
      const pages = pagesIdx !== -1 ? parseInt(row[pagesIdx], 10) : 300;
      const rawCoverUrl = coverIdx !== -1 && row[coverIdx] ? row[coverIdx].replace(/"/g, '').trim() : '';
      const coverUrl = resolveCoverUrl(rawCoverUrl);
      const label = labelIdx !== -1 && row[labelIdx] ? row[labelIdx].replace(/"/g, '').trim() : '';

      const customHeight = heightIdx !== -1 && row[heightIdx] ? parseInt(row[heightIdx], 10) : NaN;
      const customWidth = widthIdx !== -1 && row[widthIdx] ? parseInt(row[widthIdx], 10) : NaN;
      const customBgColor = colorIdx !== -1 && row[colorIdx] ? row[colorIdx].replace(/"/g, '').trim() : null;
      const customTextColor = textColorIdx !== -1 && row[textColorIdx] ? row[textColorIdx].replace(/"/g, '').trim() : null;
      const customStarsColor = starsColorIdx !== -1 && row[starsColorIdx] ? row[starsColorIdx].replace(/"/g, '').trim() : null;

      let monthRead = null;
      if (dateIdx !== -1 && row[dateIdx]) {
        const dateStr = row[dateIdx].replace(/"/g, '').trim();
        if (dateStr) {
          const d = new Date(dateStr);
          if (!isNaN(d.getTime())) {
            monthRead = d.getMonth();
          } else {
            const parts = dateStr.split(/[-/]/);
            if (parts.length >= 2) {
              const p0 = parseInt(parts[0], 10);
              const p1 = parseInt(parts[1], 10);
              if (p0 > 12 && p1 <= 12) monthRead = p1 - 1;
              else if (p0 <= 12) monthRead = p0 - 1;
            }
          }
        }
      }

      const style = getDeterminantColor(title);
      const safePages = isNaN(pages) ? 300 : pages;
      const height = !isNaN(customHeight) ? customHeight : Math.min(Math.max((safePages / 2) + 100, 160), 320);
      const width = !isNaN(customWidth) ? customWidth : Math.min(Math.max((safePages / 10) + 20, 24), 50);

      parsedBooks.push({
        id: idCounter++,
        title: title.toUpperCase(),
        author,
        color: style.bg,
        text: style.text,
        starsColor: style.star,
        rating: isNaN(rating) ? 0 : rating,
        pages: safePages,
        monthRead,
        height,
        width,
        coverUrl,
        label,
        customBgColor,
        customTextColor,
        customStarsColor
      });
    }
  }
  return parsedBooks;
};

// --- COMPONENTS ---
const AnimatedCloud = ({ top, durationClass, delay, scale = 1, opacity = 1, isCloudy = false }) => {
  const finalOpacity = isCloudy ? Math.min(1, opacity + 0.3) : opacity;
  const overlayClass = isCloudy ? 'bg-gray-300' : 'bg-white';

  return (
    <div
      className={`absolute pointer-events-none ${durationClass}`}
      style={{
        top,
        left: '100%',
        transform: `scale(${scale})`,
        opacity: finalOpacity,
        animationDelay: delay
      }}
    >
      <div className="flex flex-col items-center justify-center">
        <div className="w-16 h-4 dither-bg opacity-80"></div>
        <div className={`w-24 h-4 ${overlayClass} opacity-95`}></div>
        <div className={`w-32 h-4 ${overlayClass} relative`}>
          <div className="absolute right-0 bottom-0 w-12 h-full dither-bg opacity-60"></div>
        </div>
        <div className="w-20 h-4 dither-bg opacity-90 -mt-[1px]"></div>
      </div>
    </div>
  );
};

const PixelCat = ({ flip = false }) => {
  return (
    <div
      className={`shrink-0 z-20 flex items-end ${flip ? 'scale-x-[-1]' : ''} drop-shadow-xl w-12 h-12 sm:w-16 sm:h-16 mx-1 -mb-[15px] sm:-mb-[21px]`}
    >
      <img
        src="https://i.pinimg.com/originals/a2/12/37/a21237a810f607cda747d7c6d6706915.gif"
        alt="Animated Pixel Cat"
        className="w-full h-full object-contain pointer-events-none"
        style={{ imageRendering: 'pixelated' }}
        onError={(e) => {
          e.target.onerror = null;
          e.target.style.display = 'none';
        }}
      />
    </div>
  );
};

const Timeline = ({ books, setTooltip, onClick }) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const booksByMonth = Array.from({ length: 12 }, () => []);
  books.forEach(b => {
    if (b.monthRead !== null && b.monthRead >= 0 && b.monthRead <= 11) {
      booksByMonth[b.monthRead].push(b);
    }
  });

  if (booksByMonth.every(monthArray => monthArray.length === 0)) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-6 sm:mt-10 mb-2 px-1 sm:px-4 z-10 relative">
      <div className="w-full pb-7 pt-2">
        <div className="w-full grid grid-cols-12 items-end pb-2 border-b border-white/20">
          {months.map((month, idx) => (
            <div key={month} className="flex flex-col items-center relative w-full min-w-0">
              <div className="flex flex-col-reverse gap-1 sm:gap-1.5 mb-2 h-16 justify-start items-center">
                {booksByMonth[idx].map((book, bIdx) => (
                  <button
                    type="button"
                    key={`${book.id}-${bIdx}`}
                    aria-label={toTitleCase(book.title)}
                    onClick={() => {
                      setTooltip(prev => ({ ...prev, show: false }));
                      if (onClick) onClick(book);
                    }}
                    onMouseEnter={(e) => {
                      if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
                      setTooltip({
                        show: true,
                        x: e.clientX,
                        y: e.clientY,
                        title: book.title,
                        author: book.author,
                        rating: book.rating,
                        coverUrl: resolveCoverUrl(book.coverUrl)
                      });
                    }}
                    onMouseMove={(e) => {
                      if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
                      setTooltip(prev => ({ ...prev, x: e.clientX, y: e.clientY }));
                    }}
                    onMouseLeave={() => {
                      setTooltip(prev => ({ ...prev, show: false }));
                    }}
                    className={`w-2.5 h-2.5 rounded-full shadow-md border border-white/20 cursor-pointer hover:scale-150 active:scale-125 transition-transform ${book.color}`}
                    style={{ backgroundColor: book.customBgColor || undefined }}
                  ></button>
                ))}
              </div>
              <div className="w-px h-2 bg-white/30 absolute -bottom-2"></div>
              <span className="text-white/50 text-[8px] sm:text-[9px] font-medium uppercase tracking-normal sm:tracking-widest mt-3 absolute -bottom-6">
                {month}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Book = ({ book, index, soundEnabled, setTooltip, onClick }) => {
  const maxTitleFsByWidth = book.width - 10;
  let titleFontSize = Math.max(8, Math.min(13, maxTitleFsByWidth));

  const maxAuthorFsByWidth = book.width - 14;
  let authorFontSize = Math.max(7, Math.min(10, maxAuthorFsByWidth));

  const titleHeightEst = book.title.length * titleFontSize * 0.85;
  const authorHeightEst = book.author.length * authorFontSize * 0.85;

  const stickerSize = Math.min(book.width - 4, 28);
  const stickerSpace = book.label === 'La Tregua' ? stickerSize + 16 : 0;

  const minTextHeight = titleHeightEst + authorHeightEst + 90 + stickerSpace;
  let finalHeight = Math.max(book.height, minTextHeight);

  if (finalHeight > 400) {
    const scale = 400 / minTextHeight;
    titleFontSize = Math.max(6, titleFontSize * scale);
    authorFontSize = Math.max(5, authorFontSize * scale);
    finalHeight = 400;
  }

  return (
    <div
      onClick={() => {
        setTooltip(prev => ({ ...prev, show: false }));
        if (onClick) onClick(book);
      }}
      onMouseEnter={(e) => {
        if (soundEnabled) playHoverNote(index);
        if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
        setTooltip({
          show: true,
          x: e.clientX,
          y: e.clientY,
          title: book.title,
          author: book.author,
          rating: book.rating,
          coverUrl: resolveCoverUrl(book.coverUrl)
        });
      }}
      onMouseMove={(e) => {
        if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
        setTooltip(prev => ({ ...prev, x: e.clientX, y: e.clientY }));
      }}
      onMouseLeave={() => {
        setTooltip(prev => ({ ...prev, show: false }));
      }}
      className={`relative flex flex-col items-center justify-between rounded-t-sm shadow-[-3px_0_8px_rgba(0,0,0,0.15)] border-l border-white/10 transition-transform duration-300 hover:-translate-y-4 active:-translate-y-2 hover:z-20 cursor-pointer overflow-hidden ${book.color} ${book.text}`}
      style={{
        height: `${finalHeight}px`,
        width: `${book.width}px`,
        flexShrink: 0,
        marginRight: '1px',
        backgroundColor: book.customBgColor || undefined,
        color: book.customTextColor || undefined
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-white/10 pointer-events-none rounded-t-sm"></div>

      <div
        className={`flex flex-col mt-4 gap-[1px] shrink-0 z-10 ${book.starsColor}`}
        style={{ color: book.customStarsColor || undefined }}
      >
        {Array.from({ length: book.rating || 0 }).map((_, i) => (
          <span key={i} className="text-[6px] leading-none">★</span>
        ))}
      </div>

      <div
        className="flex-1 w-full flex justify-between items-center py-4 z-10"
        style={{ writingMode: 'vertical-rl' }}
      >
        <span
          className="font-bold whitespace-nowrap leading-none tracking-wide"
          style={{ fontSize: `${titleFontSize}px` }}
        >
          {book.title}
        </span>

        {book.label === 'La Tregua' && (
          <div
            className="z-20 drop-shadow-md rounded-full overflow-hidden shrink-0 my-2"
            style={{
              width: `${stickerSize}px`,
              height: `${stickerSize}px`,
              transform: 'rotate(-4deg)'
            }}
          >
            <img
              src="./la-tregua-sticker.png"
              alt="La Tregua Label"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}

        <span
          className="font-medium tracking-widest opacity-80 whitespace-nowrap leading-none"
          style={{ fontSize: `${authorFontSize}px` }}
        >
          {book.author}
        </span>
      </div>
    </div>
  );
};

// Cover Gallery Card Component (matches the expanded hover preview card style)
const BookCoverCard = ({ book, index, soundEnabled, onClick }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedUrl = resolveCoverUrl(book.coverUrl);

  return (
    <button
      type="button"
      onClick={() => onClick && onClick(book)}
      onMouseEnter={() => {
        if (soundEnabled) playHoverNote(index);
      }}
      className="group flex flex-col items-center p-3 bg-[#1b1c26]/80 hover:bg-[#1b1c26]/95 backdrop-blur-md text-white rounded-xl shadow-xl border border-white/15 hover:border-white/30 transition-all duration-300 hover:-translate-y-1.5 text-center w-full cursor-pointer"
    >
      <div className="w-full aspect-[2/3] rounded-lg overflow-hidden bg-black/25 mb-3 flex items-center justify-center border border-white/10">
        {resolvedUrl && !imgFailed ? (
          <img
            src={resolvedUrl}
            alt={`${book.title} cover`}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center px-3 text-center">
            <span className="text-white/40 text-[10px] uppercase tracking-widest">No Cover Image</span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between w-full px-1 leading-snug">
        <div>
          <p className="text-xs sm:text-sm font-semibold whitespace-normal break-words leading-tight">
            {toTitleCase(book.title)}
          </p>
          <p className="text-[11px] text-white/70 whitespace-normal break-words mt-1">
            by {toTitleCase(book.author)}
          </p>
        </div>
        <p className="text-xs text-amber-300 mt-2 tracking-wider">
          {renderStars(book.rating)}
        </p>
      </div>
    </button>
  );
};

// --- MAIN APP ---
export default function App() {
  const hasSheetUrl = SHEET_CSV_URL && SHEET_CSV_URL !== 'YOUR_PUBLISHED_CSV_URL_HERE';
  const [books, setBooks] = useState(hasSheetUrl ? [] : INITIAL_BOOKS);
  const [isLoading, setIsLoading] = useState(hasSheetUrl);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const bgmTimerRef = useRef(null);
  const bgmStepRef = useRef(0);

  // Dynamic Environment States
  const [timeOfDay, setTimeOfDay] = useState('day');
  const [weather, setWeather] = useState('clear');

  // Modal States
  const [selectedBook, setSelectedBook] = useState(null);
  const [showStickerModal, setShowStickerModal] = useState(false);

  // Custom Hover Tooltip & Expanded Image State
  const [tooltip, setTooltip] = useState({
    show: false,
    x: 0,
    y: 0,
    title: '',
    author: '',
    rating: 0,
    coverUrl: ''
  });
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [tooltip.coverUrl]);

  // Check time and Hermosillo weather
  useEffect(() => {
    const updateTime = () => {
      const hour = new Date().getHours();
      if (hour >= 6 && hour < 17) {
        setTimeOfDay('day');
      } else if (hour >= 17 && hour < 20) {
        setTimeOfDay('evening');
      } else {
        setTimeOfDay('night');
      }
    };

    updateTime();
    const timeIntervalId = setInterval(updateTime, 60000);

    const fetchWeather = async () => {
      try {
        const response = await fetch(WEATHER_API_URL);
        if (response.ok) {
          const data = await response.json();
          const weatherCode = data.current?.weather_code;
          setWeather(parseWeatherCode(weatherCode));
        }
      } catch (error) {
        console.error('Failed to fetch weather for Hermosillo:', error);
      }
    };

    fetchWeather();
    const weatherIntervalId = setInterval(fetchWeather, 300000);

    return () => {
      clearInterval(timeIntervalId);
      clearInterval(weatherIntervalId);
    };
  }, []);

  // 8-Bit Chiptune Synthesizer Loop Controller
  useEffect(() => {
    if (!bgmEnabled) {
      if (bgmTimerRef.current) {
        clearTimeout(bgmTimerRef.current);
        bgmTimerRef.current = null;
      }
      return;
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    const beatSeconds = 0.22;
    let isCancelled = false;

    const scheduleNextNote = () => {
      if (isCancelled || !audioCtx) return;
      const step = bgmStepRef.current % MARIO_MELODY.length;
      const [melodyFreq, beats] = MARIO_MELODY[step];
      const [bassFreq] = MARIO_BASS[step] || [0];
      const duration = beats * beatSeconds;
      const now = audioCtx.currentTime;

      playSynthTone(melodyFreq, now, duration, 'square', 0.045);
      playSynthTone(bassFreq, now, duration, 'triangle', 0.07);

      bgmStepRef.current = step + 1;
      bgmTimerRef.current = setTimeout(scheduleNextNote, duration * 1000);
    };

    scheduleNextNote();

    return () => {
      isCancelled = true;
      if (bgmTimerRef.current) {
        clearTimeout(bgmTimerRef.current);
        bgmTimerRef.current = null;
      }
    };
  }, [bgmEnabled]);

  // Fetch Books from Google Sheets
  useEffect(() => {
    const fetchBooks = async () => {
      if (!hasSheetUrl) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(SHEET_CSV_URL);
        if (!response.ok) throw new Error('Network response was not ok');
        const csvText = await response.text();
        const parsedBooks = parseGoogleSheetCSV(csvText);

        if (parsedBooks.length > 0) {
          setBooks(parsedBooks);
        } else {
          setBooks(INITIAL_BOOKS);
        }
      } catch (err) {
        console.error('Failed to fetch books from Google Sheets:', err);
        setBooks(INITIAL_BOOKS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, [hasSheetUrl]);

  const handleToggleSound = () => {
    if (!soundEnabled) {
      const ctx = getAudioContext();
      if (ctx) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.01);
      }
    }
    setSoundEnabled(prev => !prev);
  };

  const handleToggleBgm = () => {
    if (!bgmEnabled) {
      getAudioContext();
      bgmStepRef.current = 0;
    }
    setBgmEnabled(prev => !prev);
  };

  // --- SEARCH FILTERING ---
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const monthNames = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december'
  ];

  const filteredBooks = normalizedQuery
    ? books.filter(book => {
        const monthText = book.monthRead !== null && book.monthRead >= 0 ? monthNames[book.monthRead] : '';
        return (
          book.title.toLowerCase().includes(normalizedQuery) ||
          book.author.toLowerCase().includes(normalizedQuery) ||
          (book.label && book.label.toLowerCase().includes(normalizedQuery)) ||
          monthText.includes(normalizedQuery)
        );
      })
    : books;

  // --- DERIVED STATS ---
  const totalPages = filteredBooks.reduce((sum, book) => sum + (book.pages || 0), 0);
  const validRatings = filteredBooks.filter(b => b.rating && b.rating > 0);
  const averageRating = validRatings.length > 0
    ? (validRatings.reduce((sum, book) => sum + book.rating, 0) / validRatings.length).toFixed(1)
    : '0.0';

  // Viewport clamping for hover expanded image
  const previewWidth = 208;
  const clampedTooltipX = typeof window !== 'undefined'
    ? Math.max(previewWidth / 2 + 16, Math.min(window.innerWidth - previewWidth / 2 - 16, tooltip.x))
    : tooltip.x;
  const showPreviewBelow = tooltip.y < 320;

  const getThemeClass = () => {
    if (timeOfDay === 'day') {
      if (weather === 'cloudy') return 'bg-[#5a719c]';
      if (weather === 'rain' || weather === 'thunderstorm') return 'bg-[#404c63]';
      return 'bg-[#386AF5]';
    }
    if (timeOfDay === 'evening') {
      return weather === 'rain' || weather === 'thunderstorm'
        ? 'bg-gradient-to-b from-[#1c1d33] via-[#4d2a3c] to-[#6e3c32]'
        : 'bg-gradient-to-b from-[#2b2d5c] via-[#853958] to-[#db6a50]';
    }
    return 'bg-gradient-to-b from-[#060a14] via-[#0e162b] to-[#1a2642]';
  };

  return (
    <div className={`min-h-screen ${getThemeClass()} relative overflow-x-hidden font-sans selection:bg-white/30 flex flex-col transition-all duration-1000 ease-in-out`}>
      {/* Environment Effects Layer */}
      {timeOfDay === 'night' && weather !== 'rain' && weather !== 'thunderstorm' && (
        <div className="absolute inset-0 stars-bg z-0 pointer-events-none opacity-70"></div>
      )}

      {(weather === 'rain' || weather === 'thunderstorm') && (
        <div className="absolute inset-0 rain-bg z-0 pointer-events-none opacity-40"></div>
      )}

      {weather === 'thunderstorm' && (
        <div className="absolute inset-0 lightning-bg z-[1] pointer-events-none mix-blend-overlay"></div>
      )}

      {/* Custom Hover Expanded Image Preview */}
      {tooltip.show && (
        <div
          className="fixed z-[100] pointer-events-none hidden sm:flex flex-col items-center p-2.5 bg-[#1b1c26]/95 backdrop-blur-md text-white rounded-xl shadow-2xl border border-white/15 w-52 animate-cover-pop"
          style={{
            left: clampedTooltipX,
            top: showPreviewBelow ? tooltip.y + 24 : tooltip.y - 24,
            transform: showPreviewBelow ? 'translate(-50%, 0%)' : 'translate(-50%, -100%)'
          }}
        >
          {tooltip.coverUrl && !coverFailed ? (
            <img
              src={tooltip.coverUrl}
              alt={`${tooltip.title} cover`}
              className="w-full max-h-60 object-contain rounded-lg shadow-lg mb-2 bg-black/20"
              onError={() => setCoverFailed(true)}
            />
          ) : (
            <div className="w-full h-40 bg-white/5 rounded-lg flex flex-col items-center justify-center mb-2 border border-white/10 px-3 text-center">
              <span className="text-white/40 text-[10px] uppercase tracking-widest">No Cover Image</span>
            </div>
          )}
          <div className="text-center leading-snug w-full px-1">
            <p className="text-xs font-semibold whitespace-normal break-words leading-tight">{toTitleCase(tooltip.title)}</p>
            <p className="text-[11px] text-white/70 whitespace-normal break-words mt-0.5">by {toTitleCase(tooltip.author)}</p>
            <p className="text-[11px] text-amber-300 mt-1 tracking-wider">{renderStars(tooltip.rating)}</p>
          </div>
        </div>
      )}

      {/* Navbar / Tools */}
      <header className="relative w-full px-3 py-3 sm:p-4 flex flex-col sm:flex-row sm:flex-wrap justify-between items-stretch sm:items-center gap-2.5 sm:gap-3 z-50">
        <div className="text-white/60 text-[11px] sm:text-xs font-medium tracking-wider flex items-center justify-between sm:justify-start gap-2 drop-shadow-sm px-1 sm:px-0">
          <span>BOOKSHELF VISUALIZER</span>
          <span className="opacity-70" title={`Hermosillo Weather: ${weather}`}>
            {weather === 'clear' ? '☀️' : weather === 'cloudy' ? '☁️' : weather === 'rain' ? '🌧️' : '🌩️'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          {/* Search Bar */}
          <div className="relative w-full sm:w-56">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books, authors, months..."
              className="w-full min-h-[40px] sm:min-h-0 pl-9 pr-9 py-2 rounded-full text-base sm:text-xs bg-white/10 hover:bg-white/15 focus:bg-white/20 text-white placeholder-white/50 backdrop-blur-sm border border-white/15 outline-none transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white transition-colors"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* 8-Bit Synthesizer Toggle */}
            <button
              type="button"
              onClick={handleToggleBgm}
              className={`flex-1 sm:flex-initial min-h-[40px] sm:min-h-0 justify-center px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium backdrop-blur-sm transition-all flex items-center gap-2 border shadow-sm ${
                bgmEnabled
                  ? 'bg-amber-400/25 text-amber-100 border-amber-300/40'
                  : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white'
              }`}
              title="Toggle 8-Bit Chiptune Melody"
            >
              <Music size={15} className={bgmEnabled ? 'animate-bounce' : ''} />
              {bgmEnabled ? '8-Bit On' : '8-Bit Off'}
            </button>

            {/* Hover Notes Toggle */}
            <button
              type="button"
              onClick={handleToggleSound}
              className={`flex-1 sm:flex-initial min-h-[40px] sm:min-h-0 justify-center px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium backdrop-blur-sm transition-all flex items-center gap-2 border shadow-sm ${
                soundEnabled
                  ? 'bg-white/20 text-white border-white/20'
                  : 'bg-white/5 text-white/50 border-white/5 hover:bg-white/10 hover:text-white'
              }`}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              {soundEnabled ? 'Sound On' : 'Sound Off'}
            </button>
          </div>
        </div>
      </header>

      {/* Animated Background Clouds Layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <AnimatedCloud top="15%" durationClass="cloud-layer-1" delay="-10s" scale={1} opacity={0.9} isCloudy={weather !== 'clear'} />
        <AnimatedCloud top="25%" durationClass="cloud-layer-2" delay="-40s" scale={0.7} opacity={0.6} isCloudy={weather !== 'clear'} />
        <AnimatedCloud top="45%" durationClass="cloud-layer-3" delay="-70s" scale={0.8} opacity={0.7} isCloudy={weather !== 'clear'} />
        <AnimatedCloud top="60%" durationClass="cloud-layer-1" delay="-25s" scale={1.2} opacity={0.85} isCloudy={weather !== 'clear'} />
        <AnimatedCloud top="20%" durationClass="cloud-layer-4" delay="-5s" scale={1.1} opacity={0.95} isCloudy={weather !== 'clear'} />

        {weather !== 'clear' && (
          <>
            <AnimatedCloud top="35%" durationClass="cloud-layer-2" delay="-15s" scale={1.4} opacity={0.7} isCloudy={true} />
            <AnimatedCloud top="55%" durationClass="cloud-layer-4" delay="-80s" scale={0.9} opacity={0.8} isCloudy={true} />
          </>
        )}

        <AnimatedCloud top="75%" durationClass="cloud-layer-2" delay="-55s" scale={0.6} opacity={0.5} isCloudy={weather !== 'clear'} />
        <AnimatedCloud top="10%" durationClass="cloud-layer-3" delay="-90s" scale={0.9} opacity={0.8} isCloudy={weather !== 'clear'} />
      </div>

      {/* Scene Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative pt-6 sm:pt-10 z-10">
        <div className="text-center z-10 mb-8 sm:mb-14 px-4 relative">
          <h2 className="text-white/80 text-xs sm:text-sm tracking-[0.3em] font-medium uppercase mb-2 sm:mb-3 drop-shadow-sm">
            A Year In
          </h2>
          <h1 className="text-white text-4xl sm:text-5xl md:text-7xl font-serif tracking-wide drop-shadow-md" style={{ fontFamily: 'Georgia, serif' }}>
            BOOKS OF 2026
          </h1>
        </div>

        {/* Horizontally Scrollable Shelf Area */}
        <div className="relative w-full max-w-full sm:max-w-[95%] overflow-x-auto pb-6 pt-6 sm:pt-12 custom-scrollbar touch-pan-x">
          <div className="min-w-max mx-auto px-5 sm:px-12 md:px-24 flex flex-col items-center">
            <div className="flex items-end justify-center relative z-10 px-2 sm:px-4 min-h-[260px] sm:min-h-[320px]">
              {isLoading ? (
                <div className="flex items-center justify-center h-full w-full absolute pb-10">
                  <div className="text-white/50 text-sm tracking-[0.2em] font-medium animate-pulse">
                    LOADING SHELF...
                  </div>
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="flex flex-col items-center justify-center pb-12 text-white/70 text-sm gap-2">
                  <p>No books match &ldquo;{searchQuery}&rdquo;</p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs underline text-white/80 hover:text-white py-1 px-2"
                  >
                    Reset search
                  </button>
                </div>
              ) : (
                <>
                  <PixelCat />
                  {filteredBooks.map((book, index) => (
                    <Book
                      key={book.id}
                      book={book}
                      index={index}
                      soundEnabled={soundEnabled}
                      setTooltip={setTooltip}
                      onClick={setSelectedBook}
                    />
                  ))}
                  <PixelCat flip />
                </>
              )}
            </div>

            {/* Physical Shelf Line */}
            <div className="w-[105%] h-2.5 bg-[#192b5e] rounded-full shadow-lg relative z-0 -mt-[1px]">
              <div className="absolute top-full left-4 right-4 h-4 bg-black/10 blur-sm rounded-b-full"></div>
            </div>
          </div>
        </div>

        {/* Subtle Mobile Swipe Hint */}
        {!isLoading && filteredBooks.length > 0 && (
          <p className="sm:hidden text-white/45 text-[10px] tracking-[0.2em] uppercase mt-1 mb-2">
            ← Swipe shelf • Tap any book →
          </p>
        )}

        {/* Centered Timeline, Stats & Links (stays fixed to viewport width on mobile) */}
        <div className="w-full max-w-4xl mx-auto px-4 mt-4 sm:mt-6 flex flex-col items-center">
          {/* Reading Timeline */}
          <Timeline books={filteredBooks} setTooltip={setTooltip} onClick={setSelectedBook} />

          {/* Dynamic Stats Row */}
          <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-white/60 text-[11px] sm:text-xs font-medium tracking-widest uppercase mb-2 drop-shadow-sm">
            <span>{filteredBooks.length} {filteredBooks.length === 1 ? 'Book' : 'Books'}</span>
            {filteredBooks.length > 0 && (
              <>
                <span className="opacity-40 text-[10px]">●</span>
                <span>{totalPages.toLocaleString()} Pages</span>
                <span className="opacity-40 text-[10px]">●</span>
                <span className="flex items-center gap-1">{averageRating} <span className="text-[10px] -mt-0.5">★</span> Avg</span>
              </>
            )}
          </div>

          {/* La Tregua Legend */}
          <div className="flex items-center justify-center text-center gap-2 mt-1 mb-2 px-2">
            <img
              src="./la-tregua-sticker.png"
              alt="La Tregua Sticker"
              className="w-5 h-5 shrink-0 rounded-full drop-shadow-md cursor-pointer hover:ring-2 hover:ring-white/50 hover:scale-110 transition-all"
              onClick={() => setShowStickerModal(true)}
              title="View full sticker"
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
              }}
            />
            <span className="text-white/65 text-xs font-medium tracking-wide italic">
              Forma parte de: La Tregua Polígono de Lectura
            </span>
          </div>

          {/* Profile Links */}
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-3">
            <a
              href="https://www.goodreads.com/user/show/70849724-artemisa"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] bg-white/5 hover:bg-white/10 text-white/75 hover:text-white px-4 py-2 rounded-full text-xs font-medium backdrop-blur-sm transition-all border border-white/10 flex items-center gap-2 shadow-sm"
            >
              📚 Goodreads
            </a>
            <a
              href="https://pagebound.co/users/arteyescas"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] bg-white/5 hover:bg-white/10 text-white/75 hover:text-white px-4 py-2 rounded-full text-xs font-medium backdrop-blur-sm transition-all border border-white/10 flex items-center gap-2 shadow-sm"
            >
              ✨ Pagebound
            </a>
          </div>
        </div>

        {/* Book Covers Grid Section */}
        {!isLoading && filteredBooks.length > 0 && (
          <section className="w-full max-w-6xl mx-auto px-3 sm:px-8 pt-10 pb-12 z-10">
            <div className="flex items-center justify-center gap-4 mb-6 sm:mb-8">
              <div className="h-px flex-1 max-w-[120px] bg-white/20"></div>
              <h2 className="text-white/75 text-xs tracking-[0.3em] font-medium uppercase drop-shadow-sm">
                Cover Gallery
              </h2>
              <div className="h-px flex-1 max-w-[120px] bg-white/20"></div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
              {filteredBooks.map((book, index) => (
                <BookCoverCard
                  key={`grid-${book.id}`}
                  book={book}
                  index={index}
                  soundEnabled={soundEnabled}
                  onClick={setSelectedBook}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Author Reference / Credits */}
      <footer className="w-full px-6 py-5 z-20 text-white/50 text-[10px] sm:text-xs font-medium flex flex-col items-center text-center sm:items-start sm:text-left gap-1.5 drop-shadow-sm">
        <p>
          Original Creator:{' '}
          <a href="https://twitter.com/axayagrawal" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">
            @axayagrawal
          </a>
        </p>
        <div className="flex flex-row gap-3">
          <a
            href="https://axayagrawal.com/playground"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors underline decoration-white/30 underline-offset-2"
          >
            Playground
          </a>
          <a
            href="https://axayagrawal.notion.site/how-i-vibe-coded-my-2025-bookshelf-with-claude"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors underline decoration-white/30 underline-offset-2"
          >
            How it was done
          </a>
        </div>
      </footer>

      {/* Book Cover Modal */}
      {selectedBook && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 pt-14"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="relative max-w-xs sm:max-w-sm md:max-w-md w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedBook(null)}
              className="absolute -top-12 right-0 text-white/80 hover:text-white bg-white/15 hover:bg-white/25 rounded-full p-2.5 transition-colors"
              aria-label="Close modal"
            >
              <X size={22} />
            </button>

            {selectedBook.coverUrl ? (
              <img
                src={resolveCoverUrl(selectedBook.coverUrl)}
                alt={`${selectedBook.title} cover`}
                className="w-full max-h-[65vh] sm:max-h-[75vh] object-contain rounded-lg shadow-2xl"
              />
            ) : (
              <div className="w-64 h-80 sm:h-96 bg-[#2a2b38] flex flex-col items-center justify-center rounded-lg shadow-2xl border border-white/10 p-6 text-center">
                <div className="w-16 h-16 mb-4 opacity-20 bg-white rounded-full flex items-center justify-center">
                  <span className="text-2xl text-[#2a2b38]">?</span>
                </div>
                <p className="text-white/50 text-sm">No cover image added yet for</p>
                <p className="text-white font-bold mt-2 font-serif">{selectedBook.title}</p>
              </div>
            )}

            <div className="mt-4 text-center px-2">
              <p className="text-white text-sm sm:text-base font-semibold leading-snug">
                {toTitleCase(selectedBook.title)}
              </p>
              <p className="text-white/70 text-xs sm:text-sm mt-0.5">
                by {toTitleCase(selectedBook.author)}
              </p>
              <p className="text-amber-300 text-sm mt-1 tracking-wider">
                {renderStars(selectedBook.rating)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* La Tregua Sticker Modal */}
      {showStickerModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setShowStickerModal(false)}
        >
          <div
            className="relative max-w-sm md:max-w-md w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowStickerModal(false)}
              className="absolute -top-12 right-0 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <X size={24} />
            </button>

            <img
              src="./la-tregua-sticker.png"
              alt="La Tregua Full Sticker"
              className="w-full max-h-[80vh] object-contain rounded-full shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Global Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.3);
        }

        @keyframes drift {
          0% { transform: translateX(10vw); }
          100% { transform: translateX(-120vw); }
        }

        @keyframes glitter {
          0%, 49.9% { background-position: 0px 0px; opacity: 1; }
          50%, 99.9% { background-position: 4px 4px; opacity: 0.85; }
          100% { background-position: 0px 0px; opacity: 1; }
        }

        .dither-bg {
          background-color: transparent;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='4' height='4' fill='white'/%3E%3Crect x='4' y='4' width='4' height='4' fill='white'/%3E%3C/svg%3E");
          background-size: 8px 8px;
          animation: glitter 1s infinite;
        }

        .cloud-layer-1 { animation: drift 60s linear infinite; }
        .cloud-layer-2 { animation: drift 85s linear infinite; }
        .cloud-layer-3 { animation: drift 120s linear infinite; }
        .cloud-layer-4 { animation: drift 45s linear infinite; }

        .stars-bg {
          background-image:
            radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 40px 70px, #fff, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 50px 160px, #ddd, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 90px 40px, #fff, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 130px 80px, #fff, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 160px 120px, #ddd, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 200px 20px, #fff, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 250px 90px, #eee, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 300px 150px, #fff, rgba(0,0,0,0));
          background-repeat: repeat;
          background-size: 350px 350px;
          animation: twinkle 4s infinite alternate;
        }

        @keyframes twinkle {
          0% { opacity: 0.4; }
          100% { opacity: 1; }
        }

        .rain-bg {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cpath d='M10 0 L5 20 M30 10 L25 30 M50 5 L45 25 M70 15 L65 35 M90 0 L85 20 M20 50 L15 70 M40 60 L35 80 M60 45 L55 65 M80 55 L75 75' stroke='rgba(255,255,255,0.4)' stroke-width='1.5' stroke-linecap='round' /%3E%3C/svg%3E");
          background-size: 100px 100px;
          animation: rain-fall 0.4s linear infinite;
        }

        @keyframes rain-fall {
          0% { background-position: 0px 0px; }
          100% { background-position: -25px 100px; }
        }

        .lightning-bg {
          background-color: white;
          opacity: 0;
          animation: lightning-flash 15s infinite;
        }

        @keyframes lightning-flash {
          0%, 95%, 98%, 100% { opacity: 0; }
          96% { opacity: 0.8; }
          97% { opacity: 0; }
          97.5% { opacity: 0.5; }
        }

        @keyframes cover-pop {
          0% { opacity: 0; filter: blur(2px); }
          100% { opacity: 1; filter: blur(0); }
        }
        .animate-cover-pop {
          animation: cover-pop 0.14s ease-out forwards;
        }
      ` }} />
    </div>
  );
}
