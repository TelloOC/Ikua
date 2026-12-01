import { useState, useEffect } from 'react';
import { sounds } from '../utils/soundEngine';
import { useViewport } from '../hooks/useViewport';

export default function Navbar({ activeSection, onNavigate }) {
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ambientActive, setAmbientActive] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId) => {
    sounds.playWoodClick();
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(sectionId);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleAmbientToggle = () => {
    const isPlaying = sounds.toggleAmbient((active) => {
      setAmbientActive(active);
    });
    setAmbientActive(isPlaying);
  };

  return (
    <header className={`navbar-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        {/* Brand / Logo */}
        <a 
          href="#inicio" 
          className="brand-logo"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('inicio');
          }}
        >
          <div className="logo-icon-wrapper">
            <img
              src="/images/ikua-logo.jpg"
              alt="Logo oficial de Ikua"
              className="brand-logo-img"
            />
          </div>
          <div className="brand-text">
            <span className="brand-title">Ikua</span>
            {!isMobile && (
              <span className="brand-subtitle">Kukama Ikuan · Sabiduría Amazónica</span>
            )}
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav">
          {/* Solo botón principal CTA */}
        </nav>

        {/* Botón opcional sonido de la selva + CTA Comenzar a aprender + Hamburger móvil */}
        <div className="nav-actions">
          <button
            type="button"
            className={`btn-ambient-jungle ${ambientActive ? 'active' : ''}`}
            onClick={handleAmbientToggle}
            title={ambientActive ? 'Silenciar sonido natural de la selva' : 'Reproducir sonido natural de la selva en bucle'}
            aria-pressed={ambientActive}
          >
            <span className="ambient-icon">{ambientActive ? '🔊' : '🌴'}</span>
            <span className="ambient-label">
              {isMobile
                ? (ambientActive ? 'Selva ON' : 'Selva')
                : (ambientActive ? 'Selva: Activo' : 'Sonido Selva')}
            </span>
          </button>

          <button
            className="btn-primary-amazon nav-cta-btn"
            onClick={() => handleNavClick('aprender')}
            title="Ir a los módulos de aprendizaje Kokama"
          >
            <span>{isMobile ? '🌿 Aprender' : '🌿 Comenzar a aprender'}</span>
          </button>

          {/* Hamburger button (móvil) */}
          <button 
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Abrir menú de navegación"
          >
            <span className={`hamburger-bar ${mobileMenuOpen ? 'open' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-inner">
          <button className="mobile-nav-link" onClick={() => handleNavClick('inicio')}>
            <span>🌿</span> Inicio
          </button>
          <button className="mobile-nav-link" onClick={() => handleNavClick('lengua')}>
            <span>📊</span> Estadísticas & Realidad
          </button>
          <button className="mobile-nav-link" onClick={() => handleNavClick('aprender')}>
            <span>📚</span> Aprender (Módulos)
          </button>
          <button className="mobile-nav-link" onClick={() => handleNavClick('cuentos')}>
            <span>🐆</span> Cuentos & Leyendas
          </button>
          <button className="mobile-nav-link" onClick={() => handleNavClick('juegos')}>
            <span>🎮</span> Juegos Interactivos
          </button>
          <button className="mobile-nav-link" onClick={() => handleNavClick('cultura')}>
            <span>🛶</span> Cultura & Historia
          </button>
          <button className="mobile-nav-link" onClick={() => handleNavClick('contacto')}>
            <span>✉️</span> Contacto
          </button>
        </div>
      </div>
    </header>
  );
}
