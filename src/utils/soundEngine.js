// Motor de sonido Web Audio API para Ikua
// Provee efectos acústicos amazónicos naturales, pronunciación y sintetizador ambiental sin requerir archivos pesados externos.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.ambientRunning = false;
    this.ambientAudio = null;
  }

  initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Tono de marimba / madera amazónica suave para clicks de tarjetas y botones
  playWoodClick() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.13);
    } catch {
      // Ignorar restricciones de audio del navegador si ocurren
    }
  }

  // Acorde armónico de campanas de bambú para aciertos y celebraciones
  playSuccess() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 (Acorde mayor brillante)
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.06);

        gain.gain.setValueAtTime(0, this.ctx.currentTime + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + idx * 0.06 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.06 + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + idx * 0.06);
        osc.stop(this.ctx.currentTime + idx * 0.06 + 0.65);
      });
    } catch {
      // Audio context silently handled
    }
  }

  // Tono suave para fallo en minijuegos
  playGentleOops() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(190, this.ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.26);
    } catch {
      // Audio fallback
    }
  }

  // Pronunciación real en Kokama mediante HTML5 Audio (sin voces automáticas en español)
  speak(text) {
    // Intencionalmente sin speechSynthesis: solo se reproducen grabaciones reales vía KokamaAudioPlayer.
    void text;
  }

  // Limpia texto en español omitiendo palabras entre paréntesis (...) para narración fluida en Cuentos
  cleanStoryTextForSpeech(text = '') {
    return text
      .replace(/\([^)]*\)/g, '')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  // Selecciona una voz masculina fluida en español para narrar relatos de la biblioteca
  pickMaleSpanishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const spanishVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
    if (spanishVoices.length === 0) return null;

    const maleKeywords = [
      'pablo', 'jorge', 'raul', 'raúl', 'alonso', 'diego', 'juan', 'carlos',
      'andres', 'andrés', 'miguel', 'alvaro', 'álvaro', 'rodrigo', 'tomas',
      'tomás', 'enrique', 'male', 'hombre', 'man', 'alex'
    ];

    const naturalMale = spanishVoices.find((v) => {
      const name = v.name.toLowerCase();
      return name.includes('natural') && maleKeywords.some((k) => name.includes(k));
    });
    if (naturalMale) return naturalMale;

    const anyMale = spanishVoices.find((v) => {
      const name = v.name.toLowerCase();
      return maleKeywords.some((k) => name.includes(k));
    });
    if (anyMale) return anyMale;

    return spanishVoices.find((v) => v.lang.toLowerCase() === 'es-pe') || spanishVoices[0];
  }

  // Narración fluida en español con voz masculina IA para la Biblioteca de Cuentos Kokama
  narrateSpanishStory(title, spanishBody, onEnd) {
    if (!('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const cleanTitle = this.cleanStoryTextForSpeech(title);
      const cleanBody = this.cleanStoryTextForSpeech(spanishBody);
      const fullText = `${cleanTitle}. ${cleanBody}`;

      const utterance = new SpeechSynthesisUtterance(fullText);
      utterance.lang = 'es-PE';
      utterance.rate = 0.96; // Fluidez natural
      utterance.pitch = 0.88; // Tono masculino

      const voice = this.pickMaleSpanishVoice();
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => {
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      if (onEnd) onEnd();
    }
  }

  stopStoryNarration() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // Sonido natural real de selva (hojas, brisa suave y canto de pájaros) en bucle opcional
  toggleAmbient(callback) {
    if (this.ambientRunning) {
      if (this.ambientAudio) {
        this.ambientAudio.pause();
        this.ambientAudio.currentTime = 0;
      }
      this.ambientRunning = false;
      if (callback) callback(false);
      return false;
    }

    try {
      if (!this.ambientAudio) {
        const audio = new Audio('/audio/selva-ambiente.ogg');
        audio.loop = true;
        audio.volume = 0.38;
        this.ambientAudio = audio;
      }

      this.ambientAudio.play().then(() => {
        this.ambientRunning = true;
        if (callback) callback(true);
      }).catch(() => {
        this.ambientRunning = false;
        if (callback) callback(false);
      });

      this.ambientRunning = true;
      if (callback) callback(true);
      return true;
    } catch {
      this.ambientRunning = false;
      if (callback) callback(false);
      return false;
    }
  }
}

export const sounds = new SoundEngine();
