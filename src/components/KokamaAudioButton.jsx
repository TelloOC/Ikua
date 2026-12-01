import { useState } from 'react';
import { getKokamaAudioEntry } from '../data/kokamaAudioMap';
import { useKokamaAudio } from '../utils/kokamaAudioPlayer';

/**
 * Botón de altavoz para palabras y frases del diccionario Kokama.
 * - Si existe grabación real: reproduce, pausa y reanuda mediante HTML5 Audio.
 * - Si no existe grabación: muestra "Pronunciación próximamente disponible".
 */
export default function KokamaAudioButton({
  kokamaText,
  variant = 'pill', // 'pill' | 'round' | 'inline'
  className = '',
  labelIdle = 'Escuchar pronunciación',
  showUnavailableText = true
}) {
  const entry = getKokamaAudioEntry(kokamaText);
  const { currentId, status, toggleAudio } = useKokamaAudio();
  const [showNotice, setShowNotice] = useState(false);

  const isCurrent = currentId === entry.id;
  const isPlaying = isCurrent && status === 'playing';
  const isPaused = isCurrent && status === 'paused';
  const hasAudio = Boolean(entry.audioFile);

  // Si la palabra no tiene grabación real disponible, no mostrar botón de audio
  if (!hasAudio) {
    return null;
  }

  const handleClick = (e) => {
    e.stopPropagation();
    toggleAudio(entry.id, entry.audioFile);
  };

  if (variant === 'round') {
    return (
      <div className={`kokama-audio-round-wrap ${className}`}>
        <button
          type="button"
          className={`btn-audio-play-round ${isPlaying ? 'playing' : ''} ${isPaused ? 'paused' : ''} ${!hasAudio ? 'no-audio' : ''}`}
          onClick={handleClick}
          title={
            hasAudio
              ? isPlaying
                ? `Pausar ${kokamaText}`
                : isPaused
                  ? `Reanudar ${kokamaText}`
                  : `Escuchar ${kokamaText}`
              : 'Pronunciación próximamente disponible'
          }
          aria-label={
            hasAudio
              ? isPlaying
                ? `Pausar ${kokamaText}`
                : `Escuchar ${kokamaText}`
              : `${kokamaText}: Pronunciación próximamente disponible`
          }
        >
          {hasAudio ? (isPlaying ? '⏸' : isPaused ? '▶' : '🔊') : '🔇'}
        </button>
        {!hasAudio && showNotice && (
          <span className="audio-unavailable-tooltip">
            Pronunciación próximamente disponible
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`kokama-audio-control ${className}`}>
      <button
        type="button"
        className={`kokama-audio-pill-btn ${isPlaying ? 'playing' : ''} ${isPaused ? 'paused' : ''} ${!hasAudio ? 'unavailable' : ''}`}
        onClick={handleClick}
        aria-label={
          hasAudio
            ? isPlaying
              ? `Pausar ${kokamaText}`
              : isPaused
                ? `Reanudar ${kokamaText}`
                : `Escuchar ${kokamaText}`
            : 'Pronunciación próximamente disponible'
        }
      >
        <span className="audio-btn-icon">
          {hasAudio ? (isPlaying ? '⏸' : isPaused ? '▶' : '🔊') : '🔇'}
        </span>
        <span className="audio-btn-text">
          {hasAudio
            ? isPlaying
              ? 'Pausar audio'
              : isPaused
                ? 'Reanudar audio'
                : labelIdle
            : showUnavailableText
              ? 'Pronunciación próximamente disponible'
              : 'Próximamente'}
        </span>
      </button>
    </div>
  );
}
