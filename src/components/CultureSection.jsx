import { useState } from 'react';
import { sounds } from '../utils/soundEngine';
import { useViewport } from '../hooks/useViewport';
import { useCmsContent } from '../utils/cmsStore';
import MobileExpandableText, { MobilePopupModal } from './MobileExpandableText';

export default function CultureSection() {
  const { culture: cultureInfo } = useCmsContent();
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';
  const [selectedCultureId, setSelectedCultureId] = useState(cultureInfo[0]?.id);
  const [showAllHighlights, setShowAllHighlights] = useState(false);

  const currentItem = cultureInfo.find(c => c.id === selectedCultureId) || cultureInfo[0];

  const handleSelectTab = (id) => {
    sounds.playWoodClick();
    setSelectedCultureId(id);
    setShowAllHighlights(false);
  };

  return (
    <section id="cultura" className="section-container culture-section">
      <div className="section-header">
        <span className="section-eyebrow">Identidad Amazónica Peruana</span>
        <h2 className="section-title">
          {isMobile ? 'Cultura y Cosmovisión' : 'Cultura, Historia y Cosmovisión Kokama'}
        </h2>
        <p className="section-subtitle">
          {isMobile
            ? 'Saberes ancestrales, navegación en canoa y cosmovisión del pueblo Kokama.'
            : 'Un pueblo milenario de navegantes, alfareras y sabios que entienden el río como la gran arteria de la vida. Conoce sus saberes, arte y cosmovisión.'}
        </p>
      </div>

      {/* Culture Nav Tabs */}
      <div className="culture-tabs-bar">
        {cultureInfo.map((item) => (
          <button
            key={item.id}
            className={`culture-tab-pill ${selectedCultureId === item.id ? 'active' : ''}`}
            onClick={() => handleSelectTab(item.id)}
          >
            <span className="culture-pill-icon">{item.icon}</span>
            <span className="culture-pill-text">
              {isMobile ? item.tag : item.title}
            </span>
          </button>
        ))}
      </div>

      {/* Main Culture Showcase Display */}
      <div className="culture-display-card animate-fade-in">
        <div className="culture-card-grid">
          {/* Left image and visual element */}
          <div className="culture-img-wrap">
            <img 
              src={currentItem.image} 
              alt={currentItem.title}
              className="culture-hero-image"
            />
            <div className="culture-tag-overlay">
              <span className="overlay-badge">{currentItem.tag}</span>
            </div>
          </div>

          {/* Right Textual Content */}
          <div className="culture-text-content">
            <div className="culture-header-line">
              <span className="culture-big-icon">{currentItem.icon}</span>
              <div>
                <span className="culture-subtag">{currentItem.tag}</span>
                <h3 className="culture-display-title">{currentItem.title}</h3>
              </div>
            </div>

            <p className="culture-body-paragraph">
              <MobileExpandableText
                text={currentItem.content}
                maxChars={100}
                popupTitle={currentItem.title}
              />
            </p>

            <div className="culture-highlights-box">
              <h5>Puntos Clave y Tradición:</h5>
              <ul>
                {(isMobile
                  ? currentItem.highlights.slice(0, 1)
                  : currentItem.highlights
                ).map((h, idx) => (
                  <li key={idx}>
                    <span className="bullet-leaf">🍃</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              {isMobile && currentItem.highlights.length > 1 && (
                <button
                  type="button"
                  className="mobile-ver-mas-btn"
                  onClick={() => setShowAllHighlights(true)}
                >
                  Ver más ({currentItem.highlights.length - 1})
                </button>
              )}
              <MobilePopupModal
                isOpen={showAllHighlights}
                onClose={() => setShowAllHighlights(false)}
                title={`Puntos Clave · ${currentItem.tag}`}
              >
                <ul className="mobile-popup-list">
                  {currentItem.highlights.map((h, idx) => (
                    <li key={idx}>
                      <span>🍃</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </MobilePopupModal>
            </div>
          </div>
        </div>
      </div>

      {/* Cultural Pillars Cards Grid */}
      <div className="cultural-pillars-grid">
        <div className="pillar-card">
          <div className="pillar-icon">🏺</div>
          <div className="pillar-text-wrap">
            <h4>Tinajas y Vasijas</h4>
            <p>
              <MobileExpandableText
                text="Modeladas a mano con barro de quebradas y pintadas con cenizas y resinas naturales."
                maxChars={58}
                popupTitle="Tinajas y Vasijas"
              />
            </p>
          </div>
        </div>

        <div className="pillar-card">
          <div className="pillar-icon">🛶</div>
          <div className="pillar-text-wrap">
            <h4>Navegación en Canoa</h4>
            <p>
              <MobileExpandableText
                text="Técnicas milenarias para dominar los remolinos y corrientes bravas del Marañón."
                maxChars={58}
                popupTitle="Navegación en Canoa"
              />
            </p>
          </div>
        </div>

        <div className="pillar-card">
          <div className="pillar-icon">🌿</div>
          <div className="pillar-text-wrap">
            <h4>Botánica y Medicina</h4>
            <p>
              <MobileExpandableText
                text="Más de 300 especies de plantas amazónicas identificadas para curaciones corporales y espirituales."
                maxChars={58}
                popupTitle="Botánica y Medicina"
              />
            </p>
          </div>
        </div>

        <div className="pillar-card">
          <div className="pillar-icon">🎶</div>
          <div className="pillar-text-wrap">
            <h4>Cantos Ícaros</h4>
            <p>
              <MobileExpandableText
                text="Melodías ceremoniales que comunican a las personas con la madre de los bosques y ríos."
                maxChars={58}
                popupTitle="Cantos Ícaros"
              />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
