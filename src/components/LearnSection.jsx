import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { categoriesData } from '../data/kokamaData';
import { sounds } from '../utils/soundEngine';
import { useViewport } from '../hooks/useViewport';
import LearnDetailSection from './LearnDetailSection';
import MobileExpandableText from './MobileExpandableText';

export default function LearnSection() {
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  // Bloquear scroll de fondo y permitir Escape cuando el módulo flotante móvil está abierto
  useEffect(() => {
    if (!isMobile || !selectedCategoryId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCategoryId(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isMobile, selectedCategoryId]);

  const handleCardClick = (catId) => {
    sounds.playWoodClick();
    if (selectedCategoryId === catId) {
      setSelectedCategoryId(null);
    } else {
      setSelectedCategoryId(catId);
      if (!isMobile) {
        setTimeout(() => {
          const detailEl = document.getElementById('modulo-interactivo-detalle');
          if (detailEl) {
            detailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 100);
      }
    }
  };

  const handleChangeCategory = (catId) => {
    sounds.playWoodClick();
    setSelectedCategoryId(catId);
  };

  return (
    <section id="aprender" className="section-container learn-main-section">
      <div className="learn-audio-notice" role="note">
        <span>🎙️</span>
        <span>
          <strong>Nota sobre pronunciación:</strong> Algunos audios aún no están disponibles por la falta de grabaciones nativas con la pronunciación correcta en lengua Kokama.
        </span>
      </div>

      <div className="section-header">
        <span className="section-eyebrow">Módulos Didácticos</span>
        <h2 className="section-title">
          {isMobile ? 'Módulos de Aprendizaje' : 'Estructura de Aprendizaje Kokama'}
        </h2>
        <p className="section-subtitle">
          {isMobile
            ? 'Toca un módulo para practicar vocabulario, audios y tarjetas 3D.'
            : 'Selecciona cualquiera de los módulos didácticos para interactuar directamente con su contenido interno: tarjetas didácticas 3D, audios fonéticos, mini retos y catálogo de vocabulario.'}
        </p>
      </div>

      {/* 4 Category Cards: compact horizontal list on mobile, 4-col grid on tablet/desktop */}
      <div className={isMobile ? 'mobile-learn-list' : 'category-cards-grid'}>
        {categoriesData.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          if (isMobile) {
            return (
              <button
                key={cat.id}
                className={`mobile-learn-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleCardClick(cat.id)}
              >
                <span className="mobile-learn-icon">{cat.icon}</span>
                <div className="mobile-learn-body">
                  <div className="mobile-learn-meta">
                    <span className="mobile-learn-badge">{cat.badge}</span>
                    <span className="mobile-learn-count">{cat.count}</span>
                  </div>
                  <h3 className="mobile-learn-title">{cat.title}</h3>
                  <span className="mobile-learn-sub">{cat.subtitle}</span>
                  <p className="mobile-learn-desc">
                    <MobileExpandableText
                      text={cat.description}
                      maxChars={68}
                      popupTitle={cat.title}
                    />
                  </p>
                </div>
                <span className="mobile-learn-arrow">{isSelected ? '▲' : '➔'}</span>
              </button>
            );
          }
          return (
            <div
              key={cat.id}
              className={`interactive-learn-card ${isSelected ? 'selected' : ''}`}
              onClick={() => handleCardClick(cat.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleCardClick(cat.id);
                }
              }}
              title={`Ver contenido didáctico de ${cat.subtitle}`}
            >
              <div className="card-top-indicator">
                <span className="card-badge-pill">{cat.badge}</span>
                <span className="card-count-tag">{cat.count}</span>
              </div>

              <div className="card-icon-presentation">
                <span className="card-big-emoji">{cat.icon}</span>
              </div>

              <div className="card-info-content">
                <h3 className="card-title-kokama">{cat.title}</h3>
                <h4 className="card-subtitle-spanish">{cat.subtitle}</h4>
                <p className="card-desc-text">{cat.description}</p>
              </div>

              <div className="card-action-bar">
                <span className="action-explore-text">
                  {isSelected ? '▲ Plegar Módulo' : 'Abrir Módulo ➔'}
                </span>
                <span className="action-circle-arrow">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Estructura Interna del Módulo Didáctico Activo: flotante en celular, integrado en escritorio/tablet */}
      {selectedCategoryId && !isMobile && (
        <div className="module-internal-wrapper">
          <LearnDetailSection 
            selectedCategoryId={selectedCategoryId}
            onClose={() => setSelectedCategoryId(null)}
            onChangeCategory={handleChangeCategory}
          />
        </div>
      )}

      {selectedCategoryId && isMobile && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="learn-mobile-modal-backdrop"
            onClick={() => setSelectedCategoryId(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="learn-mobile-modal-shell"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="learn-mobile-modal-topbar">
                <div className="learn-mobile-modal-title">
                  <span>{categoriesData.find((c) => c.id === selectedCategoryId)?.icon}</span>
                  <strong>{categoriesData.find((c) => c.id === selectedCategoryId)?.title}</strong>
                </div>
                <button
                  type="button"
                  className="learn-mobile-modal-close"
                  onClick={() => {
                    sounds.playWoodClick();
                    setSelectedCategoryId(null);
                  }}
                  aria-label="Cerrar módulo"
                >
                  ✕ Cerrar
                </button>
              </div>

              <div className="learn-mobile-modal-body">
                <LearnDetailSection
                  selectedCategoryId={selectedCategoryId}
                  onClose={() => setSelectedCategoryId(null)}
                  onChangeCategory={handleChangeCategory}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
