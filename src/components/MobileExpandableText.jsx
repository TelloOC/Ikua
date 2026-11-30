import { useState } from 'react';
import { useViewport } from '../hooks/useViewport';

/**
 * On mobile (<640px), summarizes long text and shows a "Ver más" / "Ver menos" button.
 * On tablet/desktop, renders the full text untouched.
 */
export default function MobileExpandableText({ text, maxChars = 95, className = '' }) {
  const viewport = useViewport();
  const isMobile = viewport === 'mobile';
  const [expanded, setExpanded] = useState(false);

  if (!text) return null;

  const shouldTruncate = isMobile && text.length > maxChars;
  const displayedText =
    shouldTruncate && !expanded ? `${text.slice(0, maxChars).trimEnd()}…` : text;

  return (
    <span className={`mobile-expandable-wrap ${className}`}>
      <span>{displayedText}</span>
      {shouldTruncate && (
        <button
          type="button"
          className="mobile-ver-mas-btn"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
        >
          {expanded ? 'Ver menos ▴' : 'Ver más ▾'}
        </button>
      )}
    </span>
  );
}
