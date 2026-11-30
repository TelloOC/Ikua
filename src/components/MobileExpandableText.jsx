import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useViewport } from '../hooks/useViewport';

/**
 * Modal flotante reutilizable para mostrar contenido completo en móvil sin distorsionar las tarjetas.
 */
export function MobilePopupModal({ isOpen, onClose, title = 'Detalle completo', children }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="mobile-popup-backdrop"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="mobile-popup-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mobile-popup-header">
          <h4 className="mobile-popup-title">{title}</h4>
          <button
            type="button"
            className="mobile-popup-close"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Cerrar ventana"
          >
            ✕
          </button>
        </div>

        <div className="mobile-popup-body">
          {children}
        </div>

        <div className="mobile-popup-footer">
          <button
            type="button"
            className="mobile-popup-done-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * En móvil (<640px), resume el texto largo y muestra un botón "Ver más" que abre un pop-up flotante.
 * En tablet/escritorio, renderiza el texto completo sin cambios.
 */
export default function MobileExpandableText({
  text,
  maxChars = 95,
  className = '',
  popupTitle = 'Información completa'
}) {
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';
  const [popupOpen, setPopupOpen] = useState(false);

  if (!text) return null;

  const shouldTruncate = isMobile && text.length > maxChars;
  const displayedText = shouldTruncate
    ? `${text.slice(0, maxChars).trimEnd()}…`
    : text;

  return (
    <span className={`mobile-expandable-wrap ${className}`}>
      <span>{displayedText}</span>
      {shouldTruncate && (
        <button
          type="button"
          className="mobile-ver-mas-btn"
          onClick={(e) => {
            e.stopPropagation();
            setPopupOpen(true);
          }}
        >
          Ver más
        </button>
      )}
      <MobilePopupModal
        isOpen={popupOpen}
        onClose={() => setPopupOpen(false)}
        title={popupTitle}
      >
        <p className="mobile-popup-paragraph">{text}</p>
      </MobilePopupModal>
    </span>
  );
}
