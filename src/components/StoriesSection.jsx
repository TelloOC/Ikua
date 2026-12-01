import { useState } from 'react';
import { sounds } from '../utils/soundEngine';
import { useViewport } from '../hooks/useViewport';
import { useCmsContent } from '../utils/cmsStore';
import MobileExpandableText, { MobilePopupModal } from './MobileExpandableText';

// Color spines for the bookshelf — one per story
const BOOK_COLORS = [
  { spine: '#2d6a4f', cover: '#40916c', accent: '#b7e4c7' },
  { spine: '#1a4a6b', cover: '#1e6091', accent: '#90e0ef' },
  { spine: '#6b2d2d', cover: '#9b3a3a', accent: '#ffb347' },
  { spine: '#5b3a1a', cover: '#8b5e2a', accent: '#f9c74f' },
];

const BOOK_ICONS = ['🌊', '🐍', '🦅', '🌿'];

// Decorative SVG open-book background (desktop only)
function OpenBookBg({ tintColor = '#2d6a4f' }) {
  return (
    <svg
      className="book-bg-svg"
      viewBox="0 0 900 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Book body */}
      <rect x="10" y="30" width="880" height="490" rx="12" fill="white" opacity="0.96" />
      {/* Left page tint */}
      <rect x="10" y="30" width="430" height="490" rx="12" fill={tintColor} opacity="0.06" />
      {/* Centre spine crease */}
      <line x1="450" y1="30" x2="450" y2="520" stroke={tintColor} strokeWidth="3" opacity="0.18" />
      {/* Top + bottom binding */}
      <rect x="430" y="20" width="40" height="510" rx="6" fill={tintColor} opacity="0.12" />
      {/* Page lines – left */}
      {[80, 110, 140, 170, 200, 230, 260, 290, 320, 350, 380, 410, 440].map((y, i) => (
        <line key={`ll${i}`} x1="50" y1={y} x2="420" y2={y} stroke={tintColor} strokeWidth="1" opacity="0.08" />
      ))}
      {/* Page lines – right */}
      {[80, 110, 140, 170, 200, 230, 260, 290, 320, 350, 380, 410, 440].map((y, i) => (
        <line key={`rl${i}`} x1="480" y1={y} x2="850" y2={y} stroke={tintColor} strokeWidth="1" opacity="0.08" />
      ))}
      {/* Page curl bottom-right */}
      <path d="M850 460 Q880 490 850 520 Q820 520 820 490 Z" fill={tintColor} opacity="0.08" />
    </svg>
  );
}

// Single book on the shelf (tablet & desktop)
function BookSpine({ story, index, isActive, onClick }) {
  const palette = BOOK_COLORS[index % BOOK_COLORS.length];
  return (
    <button
      className={`library-book-spine ${isActive ? 'active' : ''}`}
      onClick={onClick}
      title={story.title}
      style={{ '--spine-color': palette.spine, '--cover-color': palette.cover, '--accent-color': palette.accent }}
      aria-label={`Abrir: ${story.title}`}
    >
      {/* Book cover face */}
      <div className="book-cover">
        <div className="book-cover-top-band" />
        <div className="book-cover-icon">{BOOK_ICONS[index % BOOK_ICONS.length]}</div>
        <div className="book-cover-title">{story.title}</div>
        <div className="book-cover-subtitle">{story.kokamaTitle}</div>
        <div className="book-cover-badge">{story.badge}</div>
      </div>
      {/* Book spine (visible from side) */}
      <div className="book-spine-side">
        <span className="book-spine-text">{story.title}</span>
      </div>
      {/* Active glow */}
      {isActive && <div className="book-active-glow" />}
    </button>
  );
}

// Compact horizontal book card for mobile (<640px)
function MobileBookCard({ story, index, isActive, onClick }) {
  const palette = BOOK_COLORS[index % BOOK_COLORS.length];
  return (
    <button
      className={`mobile-book-card ${isActive ? 'active' : ''}`}
      onClick={onClick}
      style={{ '--spine-color': palette.spine, '--cover-color': palette.cover, '--accent-color': palette.accent }}
      aria-label={`Abrir: ${story.title}`}
    >
      <div className="mobile-book-spine-bar" />
      <div className="mobile-book-icon">{BOOK_ICONS[index % BOOK_ICONS.length]}</div>
      <div className="mobile-book-meta">
        <span className="mobile-book-badge">{story.badge}</span>
        <h3 className="mobile-book-title">{story.title}</h3>
        <span className="mobile-book-kokama">{story.kokamaTitle}</span>
        <p className="mobile-book-summary">
          <MobileExpandableText
            text={story.summary}
            maxChars={70}
            popupTitle={story.title}
          />
        </p>
      </div>
      <span className="mobile-book-arrow" aria-hidden="true">
        {isActive ? '📖' : '→'}
      </span>
    </button>
  );
}

export default function StoriesSection() {
  const { stories: storiesData } = useCmsContent();
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';
  const isDesktop = viewport === 'desktop';

  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [readingMode, setReadingMode] = useState('bilingual');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [pageFlipping, setPageFlipping] = useState(false);
  const [expandedMobileText, setExpandedMobileText] = useState(false);

  const currentStory = activeStoryIndex !== null ? storiesData[activeStoryIndex] : null;
  const palette = activeStoryIndex !== null ? BOOK_COLORS[activeStoryIndex % BOOK_COLORS.length] : BOOK_COLORS[0];

  const handleSelectBook = (idx) => {
    if (idx === activeStoryIndex) return;
    sounds.stopStoryNarration();
    sounds.playWoodClick();
    setPageFlipping(true);
    setTimeout(() => {
      setActiveStoryIndex(idx);
      setIsPlayingAudio(false);
      setExpandedMobileText(false);
      // On mobile, default to 'kokama' or 'bilingual' — 'bilingual' stacks cleanly in mobile reader
      setReadingMode('bilingual');
      setPageFlipping(false);
    }, isMobile ? 180 : 350);
  };

  const handleCloseBook = () => {
    sounds.stopStoryNarration();
    sounds.playWoodClick();
    setPageFlipping(true);
    setTimeout(() => {
      setActiveStoryIndex(null);
      setIsPlayingAudio(false);
      setPageFlipping(false);
    }, isMobile ? 150 : 300);
  };

  const handleNarration = () => {
    if (!currentStory) return;
    if (isPlayingAudio) {
      sounds.stopStoryNarration();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    sounds.narrateSpanishStory(
      currentStory.title,
      currentStory.fullStorySpanish,
      () => setIsPlayingAudio(false)
    );
  };

  return (
    <section id="cuentos" className="section-container library-section">
      {/* ── Section Header ── */}
      <div className="section-header">
        <span className="section-eyebrow">Tradición Oral de Nauta y Pacaya Samiria</span>
        <h2 className="section-title library-section-title">
          <span className="library-title-icon">📚</span>
          {isMobile ? 'Cuentos Kokama' : 'Biblioteca de Cuentos Kokama'}
        </h2>
        <p className="section-subtitle">
          {isMobile
            ? 'Relatos orales de Loreto en lengua Kokama con audio y traducción.'
            : 'Relatos transmitidos por generaciones junto al fuego y a orillas del río Marañón, con sus textos originales en Kokama y su correspondiente traducción al español.'}
        </p>
      </div>

      {/* ── Bookshelf: Conditional by Viewport ── */}
      {isMobile ? (
        /* Mobile (<640px): Clean stacked library list so covers/titles never distort */
        <div className="mobile-library-shelf">
          <div className="mobile-shelf-header">
            <span>Estantería de Relatos ({storiesData.length})</span>
          </div>
          <div className="mobile-books-list">
            {storiesData.map((story, idx) => (
              <MobileBookCard
                key={story.id}
                story={story}
                index={idx}
                isActive={activeStoryIndex === idx}
                onClick={() => handleSelectBook(idx)}
              />
            ))}
          </div>
        </div>
      ) : (
        /* Tablet & Desktop: Wooden bookshelf */
        <div className={`library-shelf-wrap ${isTablet ? 'tablet-shelf' : ''}`}>
          <div className="library-shelf-top-plank">
            <div className="shelf-wood-grain" />
            <div className="shelf-wood-edge" />
          </div>

          <div className={`library-books-row ${isTablet ? 'tablet-books-row' : ''}`}>
            {storiesData.map((story, idx) => (
              <BookSpine
                key={story.id}
                story={story}
                index={idx}
                isActive={activeStoryIndex === idx}
                onClick={() => handleSelectBook(idx)}
              />
            ))}
            {/* Bookend decorative — desktop only */}
            {isDesktop && (
              <div className="library-bookend left-end" aria-hidden="true">
                <div className="bookend-body">🏺</div>
              </div>
            )}
          </div>

          <div className="library-shelf-bottom-plank">
            <div className="shelf-wood-grain" />
            <div className="shelf-wood-shadow" />
          </div>
        </div>
      )}

      {/* ── Instruction prompt when no book selected ── */}
      {activeStoryIndex === null && (
        <div className="library-prompt">
          <div className="library-prompt-icon">👆</div>
          <p>
            {isMobile
              ? 'Toca un relato de la lista para abrir y leer'
              : 'Selecciona un libro de la estantería para abrir y leer el relato'}
          </p>
        </div>
      )}

      {/* ── Open Book Reader ── */}
      {currentStory && isMobile && (
        /* Mobile single-page open book reader */
        <div
          className={`mobile-book-reader ${pageFlipping ? 'page-flip-out' : 'page-flip-in'}`}
          style={{ '--book-spine': palette.spine, '--book-cover': palette.cover, '--book-accent': palette.accent }}
        >
          <div className="mobile-reader-topbar">
            <button className="mobile-reader-back" onClick={handleCloseBook}>
              ← Estantería
            </button>
            <button className="book-close-btn mobile-close-btn" onClick={handleCloseBook} title="Cerrar libro">
              ✕
            </button>
          </div>

          <div className="book-page mobile-book-page">
            <div className="book-left-header">
              <span className="book-river-tag">🌊 {currentStory.river}</span>
              <span className="book-badge-tag">📜 {currentStory.badge}</span>
            </div>

            <h3 className="book-title-spanish">{currentStory.title}</h3>
            <h4 className="book-title-kokama"><em>{currentStory.kokamaTitle}</em></h4>

            <p className="book-summary">{currentStory.summary}</p>

            {/* Controls */}
            <div className="mobile-reader-controls">
              <div className="book-mode-row">
                {['bilingual', 'kokama', 'spanish'].map((mode) => (
                  <button
                    key={mode}
                    className={`book-mode-pill ${readingMode === mode ? 'active' : ''}`}
                    onClick={() => { sounds.playWoodClick(); setReadingMode(mode); }}
                  >
                    {mode === 'bilingual' ? '⇄ Ambos' : mode === 'kokama' ? '🌿 Kokama' : '📖 Español'}
                  </button>
                ))}
              </div>

              <button
                className={`book-audio-btn mobile-audio-btn ${isPlayingAudio ? 'playing' : ''}`}
                onClick={handleNarration}
              >
                <span className="audio-wave">{isPlayingAudio ? '⏹' : '▶'}</span>
                {isPlayingAudio ? ' Detener narración' : ' Escuchar relato'}
              </button>
            </div>

            {/* Kokama section */}
            {(readingMode === 'bilingual' || readingMode === 'kokama') && (
              <div className="mobile-lang-block">
                <div className="book-column-label">
                  <span className="lang-leaf">🌿</span>
                  Versión en Lengua Kokama
                </div>
                <div className="book-text-kokama mobile-text-scroll">
                  {currentStory.fullStoryKokama
                    .split('\n')
                    .filter((l) => l.trim() !== '')
                    .slice(0, 3)
                    .map((p, i) => (
                      <p key={i} className={p.startsWith('•') ? 'book-vocab-line' : 'book-para-kokama'}>{p}</p>
                    ))}
                </div>
              </div>
            )}

            {/* Spanish section */}
            {(readingMode === 'bilingual' || readingMode === 'spanish') && (
              <div className="mobile-lang-block">
                <div className="book-column-label">
                  <span className="lang-leaf">📖</span>
                  Traducción y Sentido en Español
                </div>
                <div className="book-text-spanish mobile-text-scroll">
                  {currentStory.fullStorySpanish
                    .split('\n')
                    .filter((l) => l.trim() !== '')
                    .slice(0, 1)
                    .map((p, i) => (
                      <p key={i} className="book-para-spanish">{p}</p>
                    ))}
                </div>
              </div>
            )}

            <button
              type="button"
              className="mobile-ver-mas-story-btn"
              onClick={() => setExpandedMobileText(true)}
            >
              Ver relato completo
            </button>

            <MobilePopupModal
              isOpen={expandedMobileText}
              onClose={() => setExpandedMobileText(false)}
              title={currentStory.title}
            >
              {(readingMode === 'bilingual' || readingMode === 'kokama') && (
                <div className="mobile-popup-story-block">
                  <h5>🌿 Lengua Kokama ({currentStory.kokamaTitle})</h5>
                  {currentStory.fullStoryKokama
                    .split('\n')
                    .filter((l) => l.trim() !== '')
                    .map((p, i) => (
                      <p key={i} className={p.startsWith('•') ? 'mobile-popup-vocab' : 'mobile-popup-paragraph'}>
                        {p}
                      </p>
                    ))}
                </div>
              )}

              {(readingMode === 'bilingual' || readingMode === 'spanish') && (
                <div className="mobile-popup-story-block">
                  <h5>📖 Traducción al Español</h5>
                  {currentStory.fullStorySpanish
                    .split('\n')
                    .filter((l) => l.trim() !== '')
                    .map((p, i) => (
                      <p key={i} className="mobile-popup-paragraph">{p}</p>
                    ))}
                </div>
              )}
            </MobilePopupModal>

            {/* Moral footer */}
            <div className="book-moral">
              <span className="moral-leaf">💡</span>
              <div>
                <span className="moral-label">Enseñanza de los abuelos:</span>
                <p className="moral-quote">"{currentStory.moral}"</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentStory && !isMobile && (
        /* Tablet & Desktop Open Book Reader */
        <div
          className={`open-book-reader ${isTablet ? 'tablet-reader' : ''} ${pageFlipping ? 'page-flip-out' : 'page-flip-in'}`}
          style={{ '--book-spine': palette.spine, '--book-cover': palette.cover, '--book-accent': palette.accent }}
        >
          {/* SVG open-book background — desktop only */}
          {isDesktop && <OpenBookBg tintColor={palette.spine} />}

          {/* Book binding decoration — desktop only */}
          {isDesktop && (
            <div className="book-reader-binding">
              <div className="binding-strap" />
              <div className="binding-center-ornament">✦</div>
              <div className="binding-strap" />
            </div>
          )}

          {/* Close button */}
          <button className="book-close-btn" onClick={handleCloseBook} title="Cerrar libro">
            ✕
          </button>

          {/* ── LEFT PAGE: Title + Kokama text ── */}
          <div className="book-page book-page-left">
            <div className="book-page-ornament top-ornament">❧</div>

            <div className="book-left-header">
              <span className="book-river-tag">🌊 {currentStory.river}</span>
              <span className="book-badge-tag">📜 {currentStory.badge}</span>
            </div>

            <h3 className="book-title-spanish">{currentStory.title}</h3>
            <h4 className="book-title-kokama"><em>{currentStory.kokamaTitle}</em></h4>

            <div className="book-divider">
              <span className="divider-line" />
              <span className="divider-ornament">🌿</span>
              <span className="divider-line" />
            </div>

            <p className="book-summary">{currentStory.summary}</p>

            <div className="book-column-label">
              <span className="lang-leaf">🌿</span>
              Versión en Lengua Kokama
            </div>
            <div className="book-text-kokama">
              {(readingMode === 'bilingual' || readingMode === 'kokama')
                ? currentStory.fullStoryKokama.split('\n').map((p, i) => (
                    <p key={i} className={p.startsWith('•') ? 'book-vocab-line' : 'book-para-kokama'}>{p}</p>
                  ))
                : <p className="book-para-muted">— modo solo español activo —</p>
              }
            </div>

            <div className="book-page-number">I</div>
            <div className="book-page-ornament bottom-ornament">❧</div>
          </div>

          {/* ── RIGHT PAGE: Controls + Spanish text ── */}
          <div className="book-page book-page-right">
            <div className="book-page-ornament top-ornament">❦</div>

            <div className="book-mode-row">
              <span className="book-mode-label">Modo lectura</span>
              {['bilingual', 'kokama', 'spanish'].map((mode) => (
                <button
                  key={mode}
                  className={`book-mode-pill ${readingMode === mode ? 'active' : ''}`}
                  onClick={() => { sounds.playWoodClick(); setReadingMode(mode); }}
                >
                  {mode === 'bilingual' ? '⇄ Bilingüe' : mode === 'kokama' ? '🌿 Kokama' : '📖 Español'}
                </button>
              ))}
            </div>

            <button
              className={`book-audio-btn ${isPlayingAudio ? 'playing' : ''}`}
              onClick={handleNarration}
            >
              <span className="audio-wave">{isPlayingAudio ? '⏹' : '▶'}</span>
              {isPlayingAudio ? ' Detener narración' : ' Escuchar relato en español'}
            </button>

            <div className="book-column-label">
              <span className="lang-leaf">📖</span>
              Traducción y Sentido en Español
            </div>
            <div className="book-text-spanish">
              {(readingMode === 'bilingual' || readingMode === 'spanish')
                ? currentStory.fullStorySpanish.split('\n').map((p, i) => (
                    <p key={i} className="book-para-spanish">{p}</p>
                  ))
                : <p className="book-para-muted">— modo solo Kokama activo —</p>
              }
            </div>

            <div className="book-moral">
              <span className="moral-leaf">💡</span>
              <div>
                <span className="moral-label">Enseñanza de los abuelos:</span>
                <p className="moral-quote">"{currentStory.moral}"</p>
              </div>
            </div>

            <div className="book-page-number">II</div>
            <div className="book-page-ornament bottom-ornament">❦</div>
          </div>
        </div>
      )}
    </section>
  );
}
