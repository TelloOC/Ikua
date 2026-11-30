// Estructura de datos que relaciona cada palabra o frase Kokama con su traducción y archivo de audio real.
// Los audios disponibles provienen de grabaciones reales de hablantes Kukama-Kukamiria (CC BY-SA 4.0, Wikimedia Commons).
// Si una entrada tiene `audioFile: null`, la interfaz muestra: "Pronunciación próximamente disponible".

export const kokamaAudioDictionary = [
  // ── Grabaciones reales disponibles (public/audio/kokama/) ──
  {
    id: 'parana',
    kokama: 'Parana',
    spanish: 'Río',
    phonetic: '[pa-ra-na]',
    category: 'Geografía fluvial',
    audioFile: '/audio/kokama/parana.ogg',
    source: 'Wikimedia Commons · CC BY-SA 4.0 (Nauta)'
  },
  {
    id: 'ikuan',
    kokama: 'Ikuan',
    spanish: 'Sabio',
    phonetic: '[i-kwan]',
    category: 'Conocimiento',
    audioFile: '/audio/kokama/ikuan.ogg',
    source: 'Wikimedia Commons · CC BY-SA 4.0 (Nauta)'
  },
  {
    id: 'uka',
    kokama: 'Uka',
    spanish: 'Casa',
    phonetic: '[u-ka]',
    category: 'Hogar',
    audioFile: '/audio/kokama/uka.ogg',
    source: 'Wikimedia Commons · CC BY-SA 4.0 (Nauta)'
  },
  {
    id: 'yutsurpaki',
    kokama: 'Yutsurpaki',
    spanish: 'Gracias',
    phonetic: '[yu-tsur-pa-ki]',
    category: 'Gratitud',
    audioFile: '/audio/kokama/yutsurpaki.ogg',
    source: 'Wikimedia Commons · CC BY-SA 4.0 (Nauta)'
  },
  {
    id: 'era-na-karuka',
    kokama: 'Era na karuka',
    spanish: 'Buenas tardes',
    phonetic: '[e-ra na ka-ru-ka]',
    category: 'Saludo vespertino',
    audioFile: '/audio/kokama/era-na-karuka.ogg',
    source: 'Wikimedia Commons · CC BY-SA 4.0 (Nauta)'
  },

  // ── Números (pendientes de grabación nativa) ──
  { id: 'wepe', kokama: 'Wepe', spanish: 'Uno', phonetic: '[we-pe]', category: 'Números', audioFile: null },
  { id: 'mukuika', kokama: 'Mukuika', spanish: 'Dos', phonetic: '[mu-kwi-ka]', category: 'Números', audioFile: null },
  { id: 'mutsapirika', kokama: 'Mutsapɨrɨka', spanish: 'Tres', phonetic: '[mu-tsa-pɨ-rɨ-ka]', category: 'Números', audioFile: null },
  { id: 'iruaka', kokama: 'Iruaka', spanish: 'Cuatro', phonetic: '[i-ru-a-ka]', category: 'Números', audioFile: null },
  { id: 'pichka', kokama: 'Pichka', spanish: 'Cinco', phonetic: '[pich-ka]', category: 'Números', audioFile: null },
  { id: 'tsukta', kokama: 'Tsukta', spanish: 'Seis', phonetic: '[tsuk-ta]', category: 'Números', audioFile: null },
  { id: 'kantsi', kokama: 'Kantsi', spanish: 'Siete', phonetic: '[kan-tsi]', category: 'Números', audioFile: null },
  { id: 'putsa', kokama: 'Putsa', spanish: 'Ocho', phonetic: '[pu-tsa]', category: 'Números', audioFile: null },
  { id: 'itskun', kokama: 'Itskun', spanish: 'Nueve', phonetic: '[its-kun]', category: 'Números', audioFile: null },
  { id: 'chunka', kokama: 'Chunka', spanish: 'Diez', phonetic: '[chun-ka]', category: 'Números', audioFile: null },

  // ── Alfabeto y Saludos (pendientes de grabación nativa) ──
  { id: 'arara', kokama: 'Arara', spanish: 'Guacamayo', phonetic: '[a-ra-ra]', category: 'Fauna / Alfabeto', audioFile: null },
  { id: 'era-kuemataka', kokama: 'Era kuemataka', spanish: 'Buen día', phonetic: '[e-ra kwe-ma-ta-ka]', category: 'Saludo', audioFile: null },
  { id: 'ikua', kokama: 'Ikua', spanish: 'Saber, conocer, ser hábil', phonetic: '[i-kwa]', category: 'Verbo', audioFile: null },
  { id: 'iara', kokama: 'Ɨara', spanish: 'Canoa', phonetic: '[ɨ-a-ra]', category: 'Navegación', audioFile: null },
  { id: 'ajan', kokama: 'Ajan', spanish: 'Este / esta (DF)', phonetic: '[a-han]', category: 'Demostrativo', audioFile: null },
  { id: 'kumitsa', kokama: 'Kumitsa', spanish: 'Hablar / lengua, idioma', phonetic: '[ku-mi-tsa]', category: 'Comunicación', audioFile: null },
  { id: 'maniawatipa-na-yuti', kokama: 'Maniawatipa na yuti', spanish: '¿Cómo estás?', phonetic: '[ma-nya-wa-ti-pa na yu-ti]', category: 'Saludo', audioFile: null },
  { id: 'ni-mania', kokama: 'Ni mania', spanish: 'Ahí bien (estoy bien)', phonetic: '[ni ma-nya]', category: 'Saludo', audioFile: null },
  { id: 'ritama', kokama: 'Ritama', spanish: 'Comunidad, pueblo', phonetic: '[ri-ta-ma]', category: 'Comunidad', audioFile: null },
  { id: 'tsaniuri', kokama: 'Tsaniuri', spanish: 'Bienvenido (ven, pasa adelante)', phonetic: '[tsa-nyu-ri]', category: 'Bienvenida', audioFile: null },
  { id: 'uni', kokama: 'Uni', spanish: 'Agua', phonetic: '[u-ni]', category: 'Elemento vital', audioFile: null },
  { id: 'ini-tseta-ikua-kuatiaraka-kukamapu', kokama: 'Ini tseta ikua kuatiaraka kukamapu', spanish: 'Queremos aprender a escribir en kukama', phonetic: '[i-ni tse-ta i-kwa kwa-tya-ra-ka ku-ka-ma-pu]', category: 'Frase', audioFile: null },

  // ── Fauna (pendientes de grabación nativa) ──
  { id: 'aimanta', kokama: 'Aɨmanta / Yawara parawa', spanish: 'Otorongo / Tigre (Jaguar)', phonetic: '[a-ɨ-man-ta]', category: 'Fauna', audioFile: null },
  { id: 'ipirawira', kokama: 'Ipirawira pɨtani', spanish: 'Bufeo Colorado', phonetic: '[i-pi-ra-wi-ra pɨ-ta-ni]', category: 'Fauna', audioFile: null },
  { id: 'iwatsu', kokama: 'Iwatsu', spanish: 'Paiche', phonetic: '[i-wa-tsu]', category: 'Fauna', audioFile: null },
  { id: 'tarikaya', kokama: 'Tarikaya / Puka', spanish: 'Taricaya / Charapa', phonetic: '[ta-ri-ka-ya / pu-ka]', category: 'Fauna', audioFile: null },
  { id: 'tapira', kokama: 'Tapira', spanish: 'Sachavaca / Tapir', phonetic: '[ta-pi-ra]', category: 'Fauna', audioFile: null },
  { id: 'arawata', kokama: 'Arawata', spanish: 'Mono Choro', phonetic: '[a-ra-wa-ta]', category: 'Fauna', audioFile: null },
  { id: 'piyakui', kokama: 'Piyakui / Aratsari', spanish: 'Tucán / Pinsha', phonetic: '[pi-ya-kwi / a-ra-tsa-ri]', category: 'Fauna', audioFile: null },

  // ── Naturaleza (pendientes de grabación nativa) ──
  { id: 'iwirati', kokama: 'Ɨwɨrati', spanish: 'Selva / Monte', phonetic: '[ɨ-wɨ-ra-ti]', category: 'Territorio', audioFile: null },
  { id: 'kuarachi', kokama: 'Kuarachi', spanish: 'Sol / Cielo', phonetic: '[kwa-ra-chi]', category: 'Astro', audioFile: null },
  { id: 'yatsi', kokama: 'Yatsɨ', spanish: 'Luna / Mes', phonetic: '[ya-tsɨ]', category: 'Astro', audioFile: null },
  { id: 'miriti', kokama: 'Mɨrɨti', spanish: 'Aguaje', phonetic: '[mɨ-rɨ-ti]', category: 'Flora', audioFile: null },
  { id: 'iwira', kokama: 'Ɨwɨra', spanish: 'Árbol / Palo', phonetic: '[ɨ-wɨ-ra]', category: 'Flora', audioFile: null },
  { id: 'tsumi', kokama: 'Tsumi', spanish: 'Curandero / Chamán', phonetic: '[tsu-mi]', category: 'Sabiduría', audioFile: null },

  // ── Frases adicionales ──
  { id: 'kukama-aitsemekatun-ini-kumitsa', kokama: 'Kukama aitsemekatun ini kumitsa', spanish: 'El kukama es nuestra verdadera lengua', phonetic: '[ku-ka-ma ai-tse-me-ka-tun i-ni ku-mi-tsa]', category: 'Frase', audioFile: null },
  { id: 'etse-tseta-ikua-kumitsa-kukama', kokama: 'Etse tseta ikua kumitsa kukama', spanish: 'Yo quiero aprender a hablar kukama', phonetic: '[et-se tse-ta i-kwa ku-mi-tsa ku-ka-ma]', category: 'Frase', audioFile: null }
];

function normalizeKey(str = '') {
  return str
    .toLowerCase()
    .trim()
    .replace(/ɨ/g, 'i')
    .replace(/[¡!¿?.,"]/g, '');
}

/**
 * Busca la entrada del diccionario de audio para una palabra o frase Kokama.
 */
export function getKokamaAudioEntry(kokamaText) {
  const norm = normalizeKey(kokamaText);
  const found = kokamaAudioDictionary.find((entry) => normalizeKey(entry.kokama) === norm);
  if (found) return found;

  return {
    id: norm.replace(/\s+/g, '-'),
    kokama: kokamaText,
    spanish: '',
    audioFile: null
  };
}
