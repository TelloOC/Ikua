import { useState, useEffect, useRef, useCallback } from 'react';
import { sounds } from '../utils/soundEngine';

const KOKAMA_WORDS_POOL = [
  { kokama: 'Uni', spanish: 'Agua', icon: '💧' },
  { kokama: 'Parana', spanish: 'Río', icon: '🌊' },
  { kokama: 'Aɨmanta', spanish: 'Otorongo', icon: '🐆' },
  { kokama: 'Arara', spanish: 'Guacamayo', icon: '🦜' },
  { kokama: 'Iwatsu', spanish: 'Paiche', icon: '🐟' },
  { kokama: 'Tarikaya', spanish: 'Taricaya', icon: '🐢' },
  { kokama: 'Wepe', spanish: 'Uno (1)', icon: '1️⃣' },
  { kokama: 'Chunka', spanish: 'Diez (10)', icon: '🔟' },
  { kokama: 'Uka', spanish: 'Casa', icon: '🛖' },
  { kokama: 'Yutsurpaki', spanish: 'Gracias', icon: '🙏' },
  { kokama: 'Ikuan', spanish: 'Sabio', icon: '🧓' },
  { kokama: 'Ɨara', spanish: 'Canoa', icon: '🛶' }
];

const TARGET_GOAL = 5;
const LOGICAL_W = 800;
const LOGICAL_H = 380;
const BANK_H = 36;
const LANES_Y = [92, 162, 232, 302];

function pickTargetAndDistractors(excludeKokama = null) {
  const pool = KOKAMA_WORDS_POOL.filter((w) => w.kokama !== excludeKokama);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = KOKAMA_WORDS_POOL.filter((w) => w.kokama !== target.kokama)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);
  return { target, choices: [target, ...others].sort(() => Math.random() - 0.5) };
}

export default function RiverCanoeGame() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const keysRef = useRef({ up: false, down: false });
  const touchTargetYRef = useRef(null);

  const [gameState, setGameState] = useState('ready'); // 'ready' | 'playing' | 'won' | 'lost'
  const [score, setScore] = useState(0);
  const [targetWord, setTargetWord] = useState(() => pickTargetAndDistractors().target);
  const [statusBanner, setStatusBanner] = useState('');
  const [trapWarning, setTrapWarning] = useState(0); // 0..100

  // Mutable simulation state for 60fps loop
  const simRef = useRef(null);

  const initSim = useCallback(() => {
    const initial = pickTargetAndDistractors();
    setTargetWord(initial.target);
    setScore(0);
    setStatusBanner('');
    setTrapWarning(0);

    simRef.current = {
      canoeX: 145,
      baseCanoeX: 145,
      canoeY: LOGICAL_H / 2,
      prevCanoeY: LOGICAL_H / 2,
      canoeTilt: 0,
      paddlePhase: 0,
      canoeW: 84,
      canoeH: 32,
      scrollOffset: 0,
      treeOffset: 0,
      speed: 2.35,
      score: 0,
      target: initial.target,
      choices: initial.choices,
      waveTimer: 0,
      rockTimer: 65,
      logs: [],
      rocks: [],
      particles: [],
      trapLevel: 0, // 0..1 (1 = atrapado -> pierde)
      invulnFrames: 0,
      shakeFrames: 0
    };
  }, []);

  const startGame = () => {
    sounds.playWoodClick();
    initSim();
    setGameState('playing');
  };

  // Keyboard controls (ArrowUp / ArrowDown)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return;
      if (e.key === 'ArrowUp' || e.key === 'Up') {
        e.preventDefault();
        keysRef.current.up = true;
      } else if (e.key === 'ArrowDown' || e.key === 'Down') {
        e.preventDefault();
        keysRef.current.down = true;
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'Up') {
        keysRef.current.up = false;
      } else if (e.key === 'ArrowDown' || e.key === 'Down') {
        keysRef.current.down = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  // Pointer / Touch vertical tracking for mobile
  const updateTouchY = (clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relY = ((clientY - rect.top) / rect.height) * LOGICAL_H;
    touchTargetYRef.current = Math.max(BANK_H + 22, Math.min(LOGICAL_H - BANK_H - 22, relY));
  };

  // Main 60fps animation loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const spawnWave = (sim) => {
      const shuffledLanes = [...LANES_Y].sort(() => Math.random() - 0.5);
      sim.choices.forEach((wordObj, idx) => {
        sim.logs.push({
          x: LOGICAL_W + 70 + idx * 95,
          y: shuffledLanes[idx],
          w: 118,
          h: 38,
          kokama: wordObj.kokama,
          spanish: wordObj.spanish,
          isTarget: wordObj.kokama === sim.target.kokama,
          hit: false
        });
      });
    };

    const spawnRock = (sim) => {
      const laneY = LANES_Y[Math.floor(Math.random() * LANES_Y.length)];
      // Evitar superponer roca exactamente encima de un tronco recién generado
      const tooClose = sim.logs.some(
        (l) => Math.abs(l.x - (LOGICAL_W + 60)) < 120 && Math.abs(l.y - laneY) < 42
      );
      if (tooClose) return;

      sim.rocks.push({
        x: LOGICAL_W + 60,
        y: laneY,
        r: 22 + Math.random() * 6
      });
    };

    const addBurst = (sim, x, y, color, count = 10) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(angle) * (1.5 + Math.random() * 2.5),
          vy: Math.sin(angle) * (1.5 + Math.random() * 2.5),
          life: 26,
          color
        });
      }
    };

    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(2, (now - lastTime) / 16.67);
      lastTime = now;
      const sim = simRef.current;
      if (!sim) return;

      // 1. Movimiento continuo del río, bosque (parallax suave) y animación de remo
      sim.scrollOffset = (sim.scrollOffset + sim.speed * dt) % 160;
      sim.treeOffset = (sim.treeOffset + sim.speed * 0.72 * dt) % 128;
      sim.paddlePhase = (sim.paddlePhase + 0.14 * dt) % (Math.PI * 2);
      if (sim.invulnFrames > 0) sim.invulnFrames -= dt;
      if (sim.shakeFrames > 0) sim.shakeFrames -= dt;

      // 2. Control de la canoa (Teclado Arriba/Abajo o Táctil)
      sim.prevCanoeY = sim.canoeY;
      const moveSpeed = 4.6 * dt;
      if (keysRef.current.up) {
        sim.canoeY -= moveSpeed;
        touchTargetYRef.current = null;
      }
      if (keysRef.current.down) {
        sim.canoeY += moveSpeed;
        touchTargetYRef.current = null;
      }
      if (touchTargetYRef.current !== null) {
        const diff = touchTargetYRef.current - sim.canoeY;
        sim.canoeY += diff * 0.22 * dt;
      }
      sim.canoeY = Math.max(BANK_H + 22, Math.min(LOGICAL_H - BANK_H - 22, sim.canoeY));
      const vy = sim.canoeY - sim.prevCanoeY;
      sim.canoeTilt += (Math.max(-0.22, Math.min(0.22, vy * 0.04)) - sim.canoeTilt) * 0.2;

      // 3. Generación continua de troncos con palabras y rocas
      sim.waveTimer -= dt;
      if (sim.waveTimer <= 0 && sim.logs.length === 0) {
        spawnWave(sim);
        sim.waveTimer = 35;
      }

      sim.rockTimer -= dt;
      if (sim.rockTimer <= 0) {
        spawnRock(sim);
        sim.rockTimer = 85 + Math.random() * 45;
      }

      // 4. Actualizar troncos y colisión con palabras Kokama
      for (let i = sim.logs.length - 1; i >= 0; i--) {
        const log = sim.logs[i];
        log.x -= sim.speed * dt;

        if (!log.hit) {
          const hitX = Math.abs(sim.canoeX - log.x) < (sim.canoeW * 0.45 + log.w * 0.45);
          const hitY = Math.abs(sim.canoeY - log.y) < (sim.canoeH * 0.5 + log.h * 0.45);

          if (hitX && hitY) {
            log.hit = true;
            if (log.isTarget) {
              sounds.playSuccess();
              sim.score += 1;
              setScore(sim.score);
              addBurst(sim, log.x, log.y, '#34d399', 14);
              setStatusBanner(`¡Excelente! "${log.kokama}" = ${log.spanish} (+1)`);

              if (sim.score >= TARGET_GOAL) {
                setGameState('won');
                return;
              }

              // Siguiente palabra sin detener la canoa ni el río
              const next = pickTargetAndDistractors(sim.target.kokama);
              sim.target = next.target;
              sim.choices = next.choices;
              sim.speed = Math.min(3.3, sim.speed + 0.18);
              sim.logs = [];
              setTargetWord(next.target);
              break;
            } else {
              sounds.playGentleOops();
              addBurst(sim, log.x, log.y, '#f87171', 8);
              setStatusBanner(`"${log.kokama}" significa "${log.spanish}". ¡Busca "${sim.target.spanish}"!`);
            }
          }
        }

        if (log.x < -140) {
          sim.logs.splice(i, 1);
        }
      }

      // 5. Actualizar rocas (atrasan la canoa; si queda atrapada, pierde)
      let hittingRock = false;
      for (let i = sim.rocks.length - 1; i >= 0; i--) {
        const rock = sim.rocks[i];
        rock.x -= sim.speed * dt;

        const dx = sim.canoeX - rock.x;
        const dy = sim.canoeY - rock.y;
        const dist = Math.hypot(dx, dy);

        if (dist < rock.r + 20) {
          hittingRock = true;
          // Atrasa la canoa hacia atrás con la corriente de la roca
          sim.canoeX -= 2.4 * dt;
          sim.trapLevel = Math.min(1, sim.trapLevel + 0.022 * dt);
          sim.shakeFrames = 6;
          if (sim.invulnFrames <= 0) {
            sounds.playGentleOops();
            addBurst(sim, rock.x, rock.y, '#e9c46a', 6);
            sim.invulnFrames = 22;
            setStatusBanner('🪨 ¡Cuidado con la roca! Esquívala para no quedar atrapado.');
          }
        }

        if (rock.x < -60) {
          sim.rocks.splice(i, 1);
        }
      }

      if (!hittingRock) {
        // Recupera suavemente su posición y reduce peligro de quedar atrapado
        sim.canoeX += (sim.baseCanoeX - sim.canoeX) * 0.03 * dt;
        sim.trapLevel = Math.max(0, sim.trapLevel - 0.008 * dt);
      }

      setTrapWarning(Math.round(sim.trapLevel * 100));

      // Si se queda atrapado en la roca o es empujado fuera del río -> pierde
      if (sim.trapLevel >= 1 || sim.canoeX <= 42) {
        sounds.playGentleOops();
        setGameState('lost');
        return;
      }

      // 6. Actualizar partículas
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) sim.particles.splice(i, 1);
      }

      // ── RENDERIZADO FLUIDO EN CANVAS ──
      ctx.save();
      if (sim.shakeFrames > 0) {
        ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
      }

      // Agua del río Amazonas / Marañón estilo cartoon vibrante
      const waterGrad = ctx.createLinearGradient(0, BANK_H, 0, LOGICAL_H - BANK_H);
      waterGrad.addColorStop(0, '#0d9488');
      waterGrad.addColorStop(0.18, '#0f766e');
      waterGrad.addColorStop(0.5, '#115e59');
      waterGrad.addColorStop(0.82, '#0f766e');
      waterGrad.addColorStop(1, '#0d9488');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Franjas de agua poco profunda junto a las orillas
      ctx.fillStyle = 'rgba(94, 234, 212, 0.14)';
      ctx.fillRect(0, BANK_H, LOGICAL_W, 18);
      ctx.fillRect(0, LOGICAL_H - BANK_H - 18, LOGICAL_W, 18);

      // Cintas de corriente cartoon suaves en movimiento continuo (módulo exacto 160)
      const waveSpacing = 160;
      for (let rowIdx = 0; rowIdx < 6; rowIdx++) {
        const rowY = BANK_H + 34 + rowIdx * 48;
        const rowShift = (sim.scrollOffset + rowIdx * 55) % waveSpacing;

        for (let x = -rowShift - waveSpacing; x < LOGICAL_W + waveSpacing; x += waveSpacing) {
          // Cinta ancha translúcida de corriente
          ctx.strokeStyle = 'rgba(153, 246, 228, 0.12)';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, rowY);
          ctx.bezierCurveTo(x + 30, rowY - 7, x + 65, rowY + 7, x + 98, rowY);
          ctx.stroke();

          // Línea brillante cartoon de espuma encima
          ctx.strokeStyle = 'rgba(236, 253, 245, 0.34)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 12, rowY - 2);
          ctx.quadraticCurveTo(x + 36, rowY - 7, x + 60, rowY - 1);
          ctx.stroke();

          // Pequeña burbuja / destello de agua
          ctx.fillStyle = 'rgba(204, 251, 241, 0.38)';
          ctx.beginPath();
          ctx.ellipse(x + 122, rowY + 4, 5, 2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Hojas decorativas de Victoria amazónica flotando cerca de las orillas
      const lilyShift = sim.scrollOffset % waveSpacing;
      for (let x = -lilyShift - waveSpacing; x < LOGICAL_W + waveSpacing; x += waveSpacing) {
        const drawLilyPad = (lx, ly, r, angle) => {
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(angle);
          ctx.fillStyle = '#16a34a';
          ctx.strokeStyle = '#052e16';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r, 0.35, Math.PI * 2 - 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };
        drawLilyPad(x + 48, BANK_H + 13, 9, 0.4);
        drawLilyPad(x + 128, LOGICAL_H - BANK_H - 13, 8, -2.4);
      }

      // Orillas arenosas y bosque amazónico estilizado (troncos y copas orgánicas, sin círculos)
      ctx.fillStyle = '#a16207';
      ctx.fillRect(0, BANK_H - 6, LOGICAL_W, 8);
      ctx.fillRect(0, LOGICAL_H - BANK_H - 2, LOGICAL_W, 8);

      // Fondo verde profundo de selva
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, LOGICAL_W, BANK_H - 4);
      ctx.fillRect(0, LOGICAL_H - BANK_H + 4, LOGICAL_W, BANK_H);

      // Helper local para dibujar copa frondosa orgánica (sin círculos)
      const drawLeafyCanopy = (cx, cy, w, h, fill, stroke) => {
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.5, cy + h * 0.2);
        ctx.quadraticCurveTo(cx - w * 0.62, cy - h * 0.25, cx - w * 0.28, cy - h * 0.45);
        ctx.quadraticCurveTo(cx - w * 0.12, cy - h * 0.85, cx + w * 0.05, cy - h * 0.62);
        ctx.quadraticCurveTo(cx + w * 0.28, cy - h * 0.82, cx + w * 0.36, cy - h * 0.38);
        ctx.quadraticCurveTo(cx + w * 0.64, cy - h * 0.18, cx + w * 0.48, cy + h * 0.22);
        ctx.quadraticCurveTo(cx + w * 0.18, cy + h * 0.38, cx, cy + h * 0.28);
        ctx.quadraticCurveTo(cx - w * 0.24, cy + h * 0.4, cx - w * 0.5, cy + h * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      // Helper local para dibujar árbol estilizado con tronco y ramas
      const drawStylizedTree = (tx, baseY, dirY, scale = 1) => {
        const trunkH = 18 * scale;
        const topY = baseY + dirY * trunkH;

        // Tronco cónico con raíces
        ctx.fillStyle = '#6b3e1b';
        ctx.strokeStyle = '#3b1f0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tx - 5 * scale, baseY);
        ctx.quadraticCurveTo(tx - 2.5 * scale, baseY + dirY * trunkH * 0.5, tx - 2 * scale, topY);
        ctx.lineTo(tx + 2 * scale, topY);
        ctx.quadraticCurveTo(tx + 2.5 * scale, baseY + dirY * trunkH * 0.5, tx + 5 * scale, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Copa trasera oscura + copa principal + brotes claros
        drawLeafyCanopy(tx, topY + dirY * 6 * scale, 42 * scale, 22 * scale, '#14532d', '#052e16');
        drawLeafyCanopy(tx - 2 * scale, topY + dirY * 3 * scale, 32 * scale, 17 * scale, '#16a34a', '#052e16');
        drawLeafyCanopy(tx + 4 * scale, topY + dirY * 1 * scale, 18 * scale, 10 * scale, '#4ade80', '#14532d');
      };

      // Helper local para palmera aguaje con hojas puntiagudas
      const drawPalmTree = (px, baseY, dirY) => {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(px, baseY);
        ctx.quadraticCurveTo(px - 4, baseY + dirY * 12, px + 3, baseY + dirY * 22);
        ctx.stroke();

        const crownX = px + 3;
        const crownY = baseY + dirY * 22;
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.3;
        const angles = [-2.5, -1.7, -0.8, 0.2, 1.0];
        angles.forEach((ang) => {
          const tipX = crownX + Math.cos(ang) * 15;
          const tipY = crownY + Math.sin(ang) * 9 * (dirY < 0 ? 1 : -1);
          ctx.beginPath();
          ctx.moveTo(crownX, crownY);
          ctx.quadraticCurveTo((crownX + tipX) / 2, crownY + dirY * 5, tipX, tipY);
          ctx.quadraticCurveTo((crownX + tipX) / 2, crownY - dirY * 2, crownX, crownY);
          ctx.fill();
          ctx.stroke();
        });
      };

      const treeSpacing = 128;
      const treeShift = sim.treeOffset;
      for (let x = -treeShift - treeSpacing; x < LOGICAL_W + treeSpacing; x += treeSpacing) {
        // Briznas de hierba puntiagudas en la ribera
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1.8;
        for (let g = 10; g < treeSpacing; g += 26) {
          ctx.beginPath();
          ctx.moveTo(x + g, BANK_H - 5);
          ctx.lineTo(x + g - 3, BANK_H - 13);
          ctx.moveTo(x + g + 3, BANK_H - 5);
          ctx.lineTo(x + g + 6, BANK_H - 12);

          ctx.moveTo(x + g + 8, LOGICAL_H - BANK_H + 5);
          ctx.lineTo(x + g + 5, LOGICAL_H - BANK_H + 13);
          ctx.moveTo(x + g + 11, LOGICAL_H - BANK_H + 5);
          ctx.lineTo(x + g + 14, LOGICAL_H - BANK_H + 12);
          ctx.stroke();
        }

        // Árboles estilizados en orilla superior e inferior
        drawStylizedTree(x + 28, BANK_H - 4, -1, 0.95);
        drawPalmTree(x + 76, BANK_H - 4, -1);
        drawStylizedTree(x + 108, BANK_H - 4, -1, 0.78);

        drawPalmTree(x + 34, LOGICAL_H - BANK_H + 4, 1);
        drawStylizedTree(x + 84, LOGICAL_H - BANK_H + 4, 1, 0.95);
      }

      // Dibujar rocas (obstáculos estilo cartoon)
      sim.rocks.forEach((rock) => {
        ctx.save();
        ctx.translate(rock.x, rock.y);
        const pulse = Math.sin(sim.paddlePhase * 2 + rock.x * 0.05) * 2;

        // Anillo de espuma animado alrededor de la roca
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.ellipse(0, 3, rock.r + 6 + pulse, rock.r * 0.72 + 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Sombra bajo la roca
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(2, 6, rock.r * 0.95, rock.r * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cuerpo principal cartoon con borde grueso
        ctx.fillStyle = '#64748b';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-rock.r, 4);
        ctx.quadraticCurveTo(-rock.r * 0.9, -rock.r * 0.85, -rock.r * 0.2, -rock.r * 0.92);
        ctx.quadraticCurveTo(rock.r * 0.55, -rock.r * 0.95, rock.r * 0.95, -rock.r * 0.15);
        ctx.quadraticCurveTo(rock.r * 0.9, rock.r * 0.8, 0, rock.r * 0.85);
        ctx.quadraticCurveTo(-rock.r * 0.85, rock.r * 0.82, -rock.r, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Faceta clara cartoon (brillo superior)
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(-rock.r * 0.2, -rock.r * 0.35, rock.r * 0.42, rock.r * 0.22, -0.3, 0, Math.PI * 2);
        ctx.fill();

        // Pequeño musgo verde encima de la roca
        ctx.fillStyle = '#22c55e';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rock.r * 0.25, -rock.r * 0.55, 5, 0, Math.PI * 2);
        ctx.arc(rock.r * 0.45, -rock.r * 0.48, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Dibujar troncos con palabras en Kokama
      sim.logs.forEach((log) => {
        ctx.save();
        ctx.translate(log.x, log.y);

        // Sombra en el agua
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.roundRect(-log.w / 2 + 3, -log.h / 2 + 5, log.w, log.h, 12);
        ctx.fill();

        // Madera del tronco
        const woodGrad = ctx.createLinearGradient(0, -log.h / 2, 0, log.h / 2);
        woodGrad.addColorStop(0, '#925e32');
        woodGrad.addColorStop(0.5, '#784820');
        woodGrad.addColorStop(1, '#583113');
        ctx.fillStyle = woodGrad;
        ctx.strokeStyle = log.hit ? '#34d399' : '#d9a467';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-log.w / 2, -log.h / 2, log.w, log.h, 12);
        ctx.fill();
        ctx.stroke();

        // Texto en Kokama
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(log.kokama, 0, 1);
        ctx.restore();
      });

      // Dibujar estela y canoa cartoon animada (Ɨara)
      ctx.save();
      ctx.translate(sim.canoeX, sim.canoeY);
      ctx.rotate(sim.canoeTilt);

      // Estela de agua animada detrás de la canoa
      const wakeWave = Math.sin(sim.paddlePhase * 2) * 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-38, -5);
      ctx.quadraticCurveTo(-55, -10 + wakeWave, -72, -14);
      ctx.moveTo(-38, 5);
      ctx.quadraticCurveTo(-55, 10 - wakeWave, -72, 14);
      ctx.stroke();

      // Sombra de la canoa en el agua
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(2, 6, 42, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Remo animado (yapukita)
      const oarSwing = Math.sin(sim.paddlePhase) * 0.45;
      ctx.save();
      ctx.translate(-2, 8);
      ctx.rotate(oarSwing);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-10, 18);
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-11, 20, 4.5, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Casco exterior de madera cartoon con borde grueso
      const hullGrad = ctx.createLinearGradient(0, -16, 0, 16);
      hullGrad.addColorStop(0, '#d97706');
      hullGrad.addColorStop(0.5, '#b45309');
      hullGrad.addColorStop(1, '#78350f');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.quadraticCurveTo(-20, -18, 44, 0);
      ctx.quadraticCurveTo(-20, 18, -42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Interior hueco de la canoa + bancos de madera
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-14, 6);
      ctx.moveTo(14, -6);
      ctx.lineTo(14, 6);
      ctx.stroke();

      // Detalle geométrico Kukama en la proa
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, -3);
      ctx.lineTo(31, 0);
      ctx.lineTo(26, 3);
      ctx.stroke();

      // Navegante cartoon con túnica esmeralda y sombrero de paja
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Sombrero cartoon
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-1, 0, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-1, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Partículas
      sim.particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life / 26);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.restore();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gameState]);

  return (
    <div className="game-screen-card animate-fade-in canoe-game-card">
      {/* HUD Superior con la palabra objetivo a elegir */}
      <div className="canoe-hud-top">
        <div className="canoe-target-box">
          <span className="canoe-target-label">🎯 Dirige la canoa hacia:</span>
          <strong className="canoe-target-word">
            {targetWord.icon} {targetWord.spanish}
          </strong>
        </div>

        <div className="canoe-hud-metrics">
          <span className="canoe-score-pill">
            Aciertos: <strong>{score} / {TARGET_GOAL}</strong>
          </span>
          {trapWarning > 0 && (
            <span className="canoe-trap-pill">
              🪨 Peligro: {trapWarning}%
            </span>
          )}
        </div>
      </div>

      {/* Escenario del Río en Movimiento */}
      <div className="canoe-stage-wrap">
        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          className="canoe-canvas"
          onTouchStart={(e) => {
            if (gameState !== 'playing') return;
            updateTouchY(e.touches[0].clientY);
          }}
          onTouchMove={(e) => {
            if (gameState !== 'playing') return;
            updateTouchY(e.touches[0].clientY);
          }}
          onTouchEnd={() => {
            touchTargetYRef.current = null;
          }}
          onPointerDown={(e) => {
            if (gameState !== 'playing' || e.pointerType === 'mouse') return;
            updateTouchY(e.clientY);
          }}
          onPointerMove={(e) => {
            if (gameState !== 'playing' || e.pointerType === 'mouse') return;
            updateTouchY(e.clientY);
          }}
        />

        {/* Pantalla inicial */}
        {gameState === 'ready' && (
          <div className="canoe-overlay">
            <span className="canoe-overlay-icon">🛶</span>
            <h4>Navegante del Marañón</h4>
            <p>
              El río no se detiene: toca <strong>5 troncos</strong> con la palabra Kokama correcta y esquiva las <strong>rocas</strong> para no quedar atrapado.
            </p>
            <p className="canoe-controls-hint">
              💻 Teclado: flechas <strong>⬆️ Arriba</strong> / <strong>⬇️ Abajo</strong> · 📱 Celular: desliza tu dedo sobre el río
            </p>
            <button type="button" className="btn-primary-amazon" onClick={startGame}>
              🌊 ¡Comenzar a Navegar!
            </button>
          </div>
        )}

        {/* Pantalla de victoria (5 palabras correctas) */}
        {gameState === 'won' && (
          <div className="canoe-overlay victory">
            <span className="canoe-overlay-icon">🏆</span>
            <h4>¡Completaste las 5 palabras Kokama!</h4>
            <p>Navegaste el río con gran destreza sin quedar atrapado en las rocas.</p>
            <button type="button" className="btn-primary-amazon" onClick={startGame}>
              🔄 Navegar de Nuevo
            </button>
          </div>
        )}

        {/* Pantalla de derrota (atrapado en una roca) */}
        {gameState === 'lost' && (
          <div className="canoe-overlay lost">
            <span className="canoe-overlay-icon">🪨</span>
            <h4>¡Te atraparon las rocas del río!</h4>
            <p>
              Lograste <strong>{score} de {TARGET_GOAL}</strong> palabras. ¡Esquiva las rocas para mantener la canoa en movimiento!
            </p>
            <button type="button" className="btn-primary-amazon" onClick={startGame}>
              🔄 Intentar de Nuevo
            </button>
          </div>
        )}
      </div>

      {/* Barra inferior de estado y ayuda de controles */}
      <div className="canoe-footer-bar">
        <span className="canoe-status-text">
          {statusBanner || 'Mantén la canoa en movimiento: ⬆️ / ⬇️ en PC o desliza con tu dedo en celular.'}
        </span>
      </div>
    </div>
  );
}
