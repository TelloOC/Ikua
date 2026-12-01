import { sounds } from '../utils/soundEngine';
import { languageStats } from '../data/kokamaData';
import { useViewport } from '../hooks/useViewport';
import heroImg from '../assets/hero_amazon_river.jpg';

export default function Hero({ onStartLearn, onExploreStories }) {
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';

  const tickerPhrases = [
    { kokama: "Etse tseta ikua kumitsa kukama", spanish: "Yo quiero aprender a hablar kukama", phonetic: "[et-se tse-ta i-kwa ku-mi-tsa ku-ka-ma]" },
    { kokama: "Kukama aitsemekatun ini kumitsa", spanish: "El kukama es nuestra verdadera lengua", phonetic: "[ku-ka-ma ai-tse-me-ka-tun i-ni ku-mi-tsa]" },
    { kokama: "Era kuemataka — Maniawatipa na yuti", spanish: "Buen día — ¿Cómo estás?", phonetic: "[e-ra kwe-ma-ta-ka ma-nya-wa-ti-pa na yu-ti]" },
    { kokama: "Ini tseta ikua kuatiaraka kukamapu", spanish: "Queremos aprender a escribir en kukama", phonetic: "[i-ni tse-ta i-kwa kwa-tya-ra-ka ku-ka-ma-pu]" },
    { kokama: "Yutsurpaki — Tsaniuri", spanish: "Gracias — Bienvenido", phonetic: "[yu-tsur-pa-ki tsa-nyu-ri]" }
  ];

  return (
    <section id="inicio" className="hero-section">
      {/* Dynamic Background Canopy Texture & Ambient Glows */}
      <div className="hero-ambient-glow glow-left"></div>
      <div className="hero-ambient-glow glow-right"></div>

      <div className="hero-container">
        <div className="hero-content">
          {/* Cultural Badge */}
          <div className="hero-badge">
            <span className="badge-dot"></span>
            {isMobile ? (
              <span className="badge-highlight">Loreto · Pueblo Kukama-Kukamiria</span>
            ) : (
              <>
                <span>Selva Peruana · Loreto & Pacaya Samiria</span>
                <span className="badge-divider">•</span>
                <span className="badge-highlight">Pueblo Kukama-Kukamiria</span>
              </>
            )}
          </div>

          {/* Main Title */}
          <h1 className="hero-title">
            {isMobile ? (
              <>
                Sabiduría Ancestral con <span className="highlight-text">Ikua</span>
              </>
            ) : (
              <>
                Descubre la Sabiduría Ancestral con{' '}
                <span className="highlight-text">Ikua</span>
              </>
            )}
          </h1>

          {/* Welcome subtitle */}
          <p className="hero-description">
            {isMobile ? (
              <>
                Aprende la lengua, mitos y cultura del pueblo <strong>Kokama</strong> de los ríos Marañón y Ucayali.
              </>
            ) : (
              <>
                Plataforma educativa interactiva sobre la lengua, mitos y cosmovisión del
                pueblo <strong>Kokama</strong>, guardianes milenarios de los ríos Marañón, Huallaga y Ucayali.
              </>
            )}
          </p>

          {/* Cultural Welcome Phrase */}
          <div className="hero-greeting-pill">
            <div className="greeting-audio-btn greeting-static">
              <span className="audio-icon">🌿</span>
              <span className="greeting-text">
                {isMobile ? (
                  <><em>"Tsaniuri! Era kuemataka"</em></>
                ) : (
                  <><em>"Tsaniuri! Era kuemataka"</em> (¡Bienvenido! Buen día)</>
                )}
              </span>
            </div>
          </div>

          {/* Call to Actions */}
          <div className="hero-actions">
            <button
              className="btn-primary-amazon"
              onClick={() => {
                sounds.playWoodClick();
                onStartLearn();
              }}
            >
              <span>🌿 Empezar a aprender</span>
              <svg className="btn-arrow" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

          </div>
        </div>

        {/* Hero Visual Card Showcase with Glassmorphism */}
        <div className="hero-visual">
          <div className="hero-image-frame">
            <img
              src={heroImg}
              alt="Vista aérea del río serpenteante en la selva amazónica peruana"
              className="hero-main-img"
              loading="eager"
            />
            <div className="hero-image-gradient-dark"></div>

            {/* Dynamic Interactive Card 1 */}
            <div className="floating-stat-card card-top">
              <span className="float-icon">🛶</span>
              <div>
                <strong className="float-title">Gente del Agua · Ɨara</strong>
                <p className="float-sub">Canoa tradicional en el río Marañón</p>
              </div>
            </div>

            {/* Dynamic Interactive Card 2 */}
            <div className="floating-stat-card card-bottom">
              <span className="float-icon">🐆</span>
              <div>
                <strong className="float-title">Aɨmanta · El Otorongo</strong>
                <p className="float-sub">Felino emblemático de la selva ('ɨwɨrati')</p>
              </div>
            </div>
          </div>

          {/* Mobile quick-info chips */}
          {isMobile && (
            <div className="mobile-hero-audio-row">
              <div className="mobile-hero-audio-chip">
                <span>🛶</span>
                <span><strong>Ɨara</strong> · Canoa</span>
              </div>
              <div className="mobile-hero-audio-chip">
                <span>🐆</span>
                <span><strong>Aɨmanta</strong> · Otorongo</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Marquee Ticker: Continuous Smooth Stream of Kokama Wisdom */}
      <div className="dynamic-wisdom-ticker">
        <div className="ticker-label-badge">
          <span>🌿 Voces del Río:</span>
        </div>
        <div className="ticker-track">
          <div className="ticker-content">
            {tickerPhrases.concat(tickerPhrases).map((item, idx) => (
              <div
                key={idx}
                className="ticker-item-btn"
              >
                <span className="ticker-kokama">{item.kokama}</span>
                <span className="ticker-dot">•</span>
                <span className="ticker-spanish">{item.spanish}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Ribbon in Glassmorphism */}
      <div className="hero-stats-ribbon">
        <div className="stats-container">
          {languageStats.map((stat, idx) => (
            <div key={idx} className="stat-card">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
              <span className="stat-detail">{stat.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
