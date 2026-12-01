// Verdant Vale — input: keyboard and mouse, one clear job.
// It translates keys and clicks into game actions and hands them to the
// callbacks main.js wires up. It never draws and never changes the rules.

import { plotFromPoint } from './render.js';

// Keys 1-4 pick tools; Q cycles the seed; E ends the day; M mutes.
const TOOL_KEYS = { 1: 'hoe', 2: 'seeds', 3: 'can', 4: 'basket' };

export function bindInput(canvas, handlers) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 940,
      y: ((event.clientY - rect.top) / rect.height) * 400,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLogical(event);
    handlers.onHover(plotFromPoint(x, y));
  });

  canvas.addEventListener('mouseleave', () => handlers.onHover(null));

  canvas.addEventListener('click', (event) => {
    const { x, y } = toLogical(event);
    const plot = plotFromPoint(x, y);
    if (plot) handlers.onPlotClick(plot.col, plot.row);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (TOOL_KEYS[event.key]) {
      handlers.onTool(TOOL_KEYS[event.key]);
      event.preventDefault();
      return;
    }
    if (key === 'q') { handlers.onCycleSeed(); return; }
    if (key === 'e') { handlers.onEndDay(); return; }
    if (key === 'm') { handlers.onMute(); return; }
    const moves = {
      arrowup: [0, -1], w: [0, -1],
      arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0],
      arrowright: [1, 0], d: [1, 0],
    };
    if (moves[key]) {
      handlers.onMove(moves[key][0], moves[key][1]);
      event.preventDefault();
      return;
    }
    if (key === ' ' || key === 'enter') {
      handlers.onUse();
      event.preventDefault();
    }
  });
}
