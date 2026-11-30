import { useState, useEffect } from 'react';

/**
 * Reproductor HTML5 Audio singleton para grabaciones reales en lengua Kokama.
 * Soporta reproducción, pausa y reanudación sin voces automáticas ni TTS en español.
 */
class KokamaAudioPlayer {
  constructor() {
    this.audio = null;
    this.currentId = null;
    this.status = 'idle'; // 'idle' | 'playing' | 'paused'
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener({ currentId: this.currentId, status: this.status });
    return () => this.listeners.delete(listener);
  }

  notify() {
    const snapshot = { currentId: this.currentId, status: this.status };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    this.currentId = null;
    this.status = 'idle';
    this.notify();
  }

  toggle(id, audioUrl) {
    if (!audioUrl) return;

    // Si es el mismo audio: alternar pausa / reanudación
    if (this.currentId === id && this.audio) {
      if (this.status === 'playing') {
        this.audio.pause();
        this.status = 'paused';
        this.notify();
        return;
      }
      if (this.status === 'paused') {
        this.audio.play().then(() => {
          this.status = 'playing';
          this.notify();
        }).catch(() => {
          this.stop();
        });
        return;
      }
    }

    // Nuevo audio: detener el anterior y reproducir el nuevo con HTML5 Audio
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }

    const audio = new Audio(audioUrl);
    this.audio = audio;
    this.currentId = id;
    this.status = 'playing';
    this.notify();

    audio.addEventListener('ended', () => {
      if (this.audio === audio) {
        this.currentId = null;
        this.status = 'idle';
        this.audio = null;
        this.notify();
      }
    });

    audio.addEventListener('error', () => {
      if (this.audio === audio) {
        this.stop();
      }
    });

    audio.play().catch(() => {
      if (this.audio === audio) {
        this.stop();
      }
    });
  }
}

export const kokamaAudioPlayer = new KokamaAudioPlayer();

/**
 * Hook de React para suscribirse al estado del reproductor HTML5 Audio.
 */
export function useKokamaAudio() {
  const [state, setState] = useState({
    currentId: kokamaAudioPlayer.currentId,
    status: kokamaAudioPlayer.status
  });

  useEffect(() => {
    return kokamaAudioPlayer.subscribe(setState);
  }, []);

  return {
    currentId: state.currentId,
    status: state.status,
    toggleAudio: (id, audioUrl) => kokamaAudioPlayer.toggle(id, audioUrl),
    stopAudio: () => kokamaAudioPlayer.stop()
  };
}
