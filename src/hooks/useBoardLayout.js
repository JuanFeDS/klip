import { useState, useRef } from 'react';
import { useDrag } from './useDrag';
import { MARGIN, gridLayout, gridBox, scatter, freeBox } from '../utils/layout';

const SCROLLBAR = 8;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Coloca los tableros en ambas vistas y gestiona su arrastre; solo guarda al soltar. */
export function useBoardLayout({ categories, view, size, panelOpen, onReorder, onPlace, onDropTab }) {
  const zoneRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const draft = useRef(null);
  // El último tablero movido queda encima.
  const [front, setFront] = useState([]);

  const narrow = size.width <= 760;
  const width = size.width - (narrow ? 14 : 34);
  const full = size.height - (narrow ? 8 : 10);
  const height = (narrow && panelOpen ? 128 : full) - SCROLLBAR - MARGIN * 2;

  const order = preview?.order ?? categories.map(category => category.id);
  const boards = order.map(id => categories.find(category => category.id === id)).filter(Boolean);
  const grid = gridLayout(Math.max(1, boards.length), { width, height, panelOpen, narrow });
  const spots = scatter(categories.length, { width, height, narrow });

  const boxes = new Map(boards.map((board, index) => {
    if (view === 'grid') return [board.id, gridBox(index, grid)];
    const spot = spots[categories.findIndex(category => category.id === board.id)];
    // En el móvil las posiciones del escritorio no caben: se acomoda solo y no se pisan.
    const saved = !narrow && board.x != null && { x: board.x, y: board.y / 1000 };
    return [board.id, freeBox({ ...spot, ...saved, ...preview?.places?.[board.id] }, height)];
  }));

  const boardDrag = (active, zone) => {
    const frame = zone.getBoundingClientRect();
    return {
      x: active.px - active.dx - frame.left + zone.scrollLeft,
      y: active.py - active.dy - frame.top,
      pointerX: active.px - frame.left + zone.scrollLeft - MARGIN,
      pointerY: active.py - frame.top - MARGIN,
    };
  };

  const drag = useDrag({
    scroller: zoneRef,
    onStart: () => { draft.current = null; },
    onMove: active => {
      if (active.type !== 'board' || (view === 'free' && narrow)) return;
      const point = boardDrag(active, zoneRef.current);
      const box = boxes.get(active.id);
      if (view === 'free') {
        draft.current = {
          places: {
            [active.id]: {
              x: Math.round(Math.max(MARGIN, point.x)),
              y: clamp(point.y - MARGIN, 0, height - box.height) / height,
            },
          },
        };
      } else {
        const column = Math.floor(point.pointerX / (grid.width + grid.gap));
        const row = clamp(Math.floor(point.pointerY / (grid.height + grid.gap)), 0, grid.rows - 1);
        const ids = draft.current?.order ?? categories.map(category => category.id);
        const next = ids.filter(id => id !== active.id);
        next.splice(clamp(column * grid.rows + row, 0, next.length), 0, active.id);
        draft.current = { order: next };
      }
      setPreview(draft.current);
    },
    onEnd: (ended, accept) => {
      const result = draft.current;
      draft.current = null;
      setPreview(null);
      if (!accept) return;
      if (ended.type === 'pin') {
        if (ended.over) onDropTab(ended.id, ended.over);
        return;
      }
      if (result?.order) onReorder(result.order);
      if (result?.places) {
        setFront(previous => [...previous.filter(id => id !== ended.id), ended.id]);
        // Al mover uno se fijan todos, para que el resto no salte la próxima vez.
        onPlace(categories.map((category, index) => {
          const place = result.places[category.id]
            ?? (category.x != null ? { x: category.x, y: category.y / 1000 } : spots[index]);
          return { id: category.id, x: Math.round(place.x), y: Math.round(place.y * 1000) };
        }));
      }
    },
  });

  // El tablero que se lleva en la cuadrícula sigue al puntero.
  if (drag?.type === 'board' && view === 'grid' && zoneRef.current) {
    const point = boardDrag(drag, zoneRef.current);
    const box = boxes.get(drag.id);
    if (box) boxes.set(drag.id, { ...box, x: point.x, y: clamp(point.y, 0, Math.max(0, height - box.height)) });
  }

  const canvasWidth = Math.max(0, ...[...boxes.values()].map(box => box.x + box.width)) + MARGIN;

  return { zoneRef, front, boards, boxes, drag, canvasWidth, narrow, zoneWidth: grid.zone };
}
