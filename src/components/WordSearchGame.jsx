import { useState, useMemo } from 'react';
import { wordSearchData } from '../data/kokamaData';
import { sounds } from '../utils/soundEngine';

const FILL_LETTERS = 'AEIUKMNPRSTWY';
const DIRECTIONS = [
  [0, 1],   // derecha
  [1, 0],   // abajo
  [1, 1],   // diagonal abajo-derecha
  [1, -1],  // diagonal abajo-izquierda
  [0, -1],  // izquierda
  [-1, 0]   // arriba
];

function buildBoard(wordsList, size) {
  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const sorted = [...wordsList].sort((a, b) => b.word.length - a.word.length);

  for (const item of sorted) {
    const word = item.word.toUpperCase();
    let placed = false;

    for (let attempt = 0; attempt < 180 && !placed; attempt++) {
      const [dr, dc] = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
      const r0 = Math.floor(Math.random() * size);
      const c0 = Math.floor(Math.random() * size);
      const rEnd = r0 + dr * (word.length - 1);
      const cEnd = c0 + dc * (word.length - 1);

      if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;

      let fits = true;
      for (let i = 0; i < word.length; i++) {
        const rr = r0 + dr * i;
        const cc = c0 + dc * i;
        const existing = grid[rr][cc];
        if (existing !== '' && existing !== word[i]) {
          fits = false;
          break;
        }
      }

      if (fits) {
        for (let i = 0; i < word.length; i++) {
          grid[r0 + dr * i][c0 + dc * i] = word[i];
        }
        placed = true;
      }
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = FILL_LETTERS[Math.floor(Math.random() * FILL_LETTERS.length)];
      }
    }
  }

  return grid;
}

function getLineCells(start, end) {
  if (!start || !end) return [];
  const dr = end.r - start.r;
  const dc = end.c - start.c;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [start];

  // Debe ser línea recta: horizontal, vertical o diagonal exacta (45°)
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) {
    return [];
  }

  const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
  const cells = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({ r: start.r + stepR * i, c: start.c + stepC * i });
  }
  return cells;
}

export default function WordSearchGame() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [boardSeed, setBoardSeed] = useState(0);
  const [foundWords, setFoundWords] = useState([]);
  const [foundCells, setFoundCells] = useState([]);
  const [startCell, setStartCell] = useState(null);
  const [hoverCell, setHoverCell] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const currentRound = wordSearchData[roundIndex];
  const size = currentRound.size;

  const grid = useMemo(() => {
    void boardSeed;
    return buildBoard(currentRound.words, size);
  }, [currentRound, size, boardSeed]);

  const previewCells = useMemo(() => {
    if (!startCell || !hoverCell) return startCell ? [startCell] : [];
    const line = getLineCells(startCell, hoverCell);
    return line.length > 0 ? line : [startCell];
  }, [startCell, hoverCell]);

  const checkSelection = (a, b) => {
    const line = getLineCells(a, b);
    if (line.length < 2) {
      return false;
    }

    const forward = line.map(({ r, c }) => grid[r][c]).join('');
    const backward = [...forward].reverse().join('');

    const matched = currentRound.words.find(
      (w) =>
        !foundWords.includes(w.word) &&
        (w.word === forward || w.word === backward)
    );

    if (matched) {
      sounds.playSuccess();
      setFoundWords((prev) => [...prev, matched.word]);
      setFoundCells((prev) => [
        ...prev,
        ...line.map((cell) => `${cell.r}-${cell.c}`)
      ]);
      setFeedbackMsg(`¡Encontraste "${matched.word}" (${matched.meaning})!`);
      return true;
    }

    sounds.playGentleOops();
    setFeedbackMsg('Esa selección no coincide. Toca la primera y última letra en línea recta.');
    return false;
  };

  const handleCellMouseDown = (r, c) => {
    // Si ya había una primera letra seleccionada y no está arrastrando, completar el toque-2
    if (startCell && !(startCell.r === r && startCell.c === c)) {
      checkSelection(startCell, { r, c });
      setStartCell(null);
      setHoverCell(null);
      setIsDragging(false);
      return;
    }

    // Tocar la misma celda cancela selección
    if (startCell && startCell.r === r && startCell.c === c) {
      setStartCell(null);
      setHoverCell(null);
      setIsDragging(false);
      return;
    }

    sounds.playWoodClick();
    setStartCell({ r, c });
    setHoverCell({ r, c });
    setIsDragging(true);
    setFeedbackMsg('');
  };

  const handleCellMouseEnter = (r, c) => {
    if (startCell) {
      setHoverCell({ r, c });
    }
  };

  const handleCellMouseUp = (r, c) => {
    if (!isDragging || !startCell) return;
    setIsDragging(false);

    // Si arrastró a otra celda, validar de inmediato
    if (startCell.r !== r || startCell.c !== c) {
      checkSelection(startCell, { r, c });
      setStartCell(null);
      setHoverCell(null);
    }
  };

  const resetRound = (nextIdx = roundIndex) => {
    sounds.playWoodClick();
    setRoundIndex(nextIdx);
    setBoardSeed((s) => s + 1);
    setFoundWords([]);
    setFoundCells([]);
    setStartCell(null);
    setHoverCell(null);
    setIsDragging(false);
    setFeedbackMsg('');
  };

  const allFound = foundWords.length === currentRound.words.length;

  return (
    <div className="game-screen-card animate-fade-in pupiletras-card">
      <div className="pupiletras-header">
        <div>
          <span className="pupiletras-badge">{currentRound.badge}</span>
          <h3 className="pupiletras-title">Mini Pupiletras Kokama: {currentRound.title}</h3>
          <p className="pupiletras-instructions">
            Toca la <strong>primera letra</strong> y luego la <strong>última letra</strong> de cada palabra (horizontal, vertical o diagonal).
          </p>
        </div>

        <div className="pupiletras-stats">
          <span className="pupiletras-counter">
            {foundWords.length} / {currentRound.words.length} encontradas
          </span>
        </div>
      </div>

      {/* Selector de temática: Animales, Números, Saludos */}
      <div className="pupiletras-rounds-bar">
        {wordSearchData.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            className={`pupiletras-round-pill ${idx === roundIndex ? 'active' : ''}`}
            onClick={() => resetRound(idx)}
          >
            {r.badge}
          </button>
        ))}
        <button
          type="button"
          className="pupiletras-shuffle-btn"
          onClick={() => resetRound(roundIndex)}
          title="Generar nuevo tablero"
        >
          🔄 Nuevo tablero
        </button>
      </div>

      <div className="pupiletras-layout">
        {/* Cuadrícula de letras */}
        <div
          className="pupiletras-grid"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          onMouseLeave={() => {
            if (isDragging) setIsDragging(false);
          }}
        >
          {grid.map((row, r) =>
            row.map((letter, c) => {
              const key = `${r}-${c}`;
              const isFound = foundCells.includes(key);
              const isStart = startCell && startCell.r === r && startCell.c === c;
              const isPreview = previewCells.some((cell) => cell.r === r && cell.c === c);

              return (
                <button
                  key={key}
                  type="button"
                  className={`pupiletras-cell ${isFound ? 'found' : ''} ${isPreview ? 'preview' : ''} ${isStart ? 'start' : ''}`}
                  onMouseDown={() => handleCellMouseDown(r, c)}
                  onMouseEnter={() => handleCellMouseEnter(r, c)}
                  onMouseUp={() => handleCellMouseUp(r, c)}
                  aria-label={`Fila ${r + 1} columna ${c + 1}: ${letter}`}
                >
                  {letter}
                </button>
              );
            })
          )}
        </div>

        {/* Lista de palabras a encontrar */}
        <div className="pupiletras-wordlist-panel">
          <h4 className="wordlist-heading">Palabras Kokama a buscar</h4>
          <div className="pupiletras-words-grid">
            {currentRound.words.map((item) => {
              const isDone = foundWords.includes(item.word);
              return (
                <div
                  key={item.word}
                  className={`pupiletras-word-chip ${isDone ? 'found' : ''}`}
                >
                  <span className="word-chip-icon">{item.icon}</span>
                  <div className="word-chip-text">
                    <strong>{item.word}</strong>
                    <span>{item.meaning}</span>
                  </div>
                  {isDone && <span className="word-chip-check">✓</span>}
                </div>
              );
            })}
          </div>

          {feedbackMsg && (
            <div className={`pupiletras-feedback ${feedbackMsg.includes('Encontraste') ? 'ok' : 'hint'}`}>
              {feedbackMsg}
            </div>
          )}

          {allFound && (
            <div className="pupiletras-victory animate-fade-in">
              <p>🎉 ¡Completaste todas las palabras de <strong>{currentRound.title}</strong>!</p>
              <button
                type="button"
                className="btn-primary-amazon"
                onClick={() => resetRound((roundIndex + 1) % wordSearchData.length)}
              >
                Siguiente Categoría ➔
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
