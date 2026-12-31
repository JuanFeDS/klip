import { useState, useEffect, useRef } from 'react';

const THRESHOLD = 6;
const LONG_PRESS = 320;
const EDGE = 54;

/**
 * Un mismo gesto mueve pestañas ([data-pin]) y tableros ([data-tablero]).
 * Con el dedo hay que mantener pulsado, para no estorbar al desplazamiento.
 */
export function useDrag({ scroller, onStart, onMove, onEnd }) {
  const [drag, setDrag] = useState(null);
  const handlers = useRef({});
  handlers.current = { onStart, onMove, onEnd };

  useEffect(() => {
    let touch = null;
    let active = null;
    let frame = 0;
    let swallowClick = false;

    const release = () => {
      clearTimeout(touch?.wait);
      touch = null;
    };
    const update = changes => {
      active = { ...active, ...changes };
      const over = active.type === 'pin'
        ? document.elementFromPoint(active.px, active.py)?.closest('[data-tablero]')?.dataset.tablero ?? null
        : null;
      active = { ...active, over };
      setDrag(active);
      handlers.current.onMove(active);
    };
    const scroll = () => {
      if (!active) return;
      const zone = scroller.current;
      const frameBox = zone.getBoundingClientRect();
      const { px, py } = active;
      if (py > frameBox.top && py < frameBox.bottom) {
        const step = (px < frameBox.left + EDGE && -9) || (px > frameBox.right - EDGE && px < frameBox.right + 20 && 9) || 0;
        const before = zone.scrollLeft;
        if (step) zone.scrollLeft += step;
        if (zone.scrollLeft !== before) update({});
      }
      frame = requestAnimationFrame(scroll);
    };
    const start = () => {
      const { pin, board, x, y } = touch;
      const element = pin ?? board;
      const box = element.getBoundingClientRect();
      active = {
        type: pin ? 'pin' : 'board',
        id: pin ? pin.dataset.pin : board.dataset.tablero,
        px: x, py: y, dx: x - box.left, dy: y - box.top,
      };
      document.body.classList.add('llevando');
      handlers.current.onStart(active);
      update({});
      frame = requestAnimationFrame(scroll);
    };
    const finish = accept => {
      const ended = active;
      active = null;
      cancelAnimationFrame(frame);
      document.body.classList.remove('llevando');
      swallowClick = true;
      setTimeout(() => { swallowClick = false; });
      setDrag(null);
      handlers.current.onEnd(ended, accept);
    };

    const listeners = {
      pointerdown: event => {
        if (event.button || !event.isPrimary || event.target.closest('.mover, .copiar, .mas, .redonda, dialog')) return;
        const pin = event.target.closest('[data-pin]');
        const board = event.target.closest('[data-tablero]');
        if (!pin && !board) return;
        touch = { pin, board, x: event.clientX, y: event.clientY, pointer: event.pointerId };
        if (event.pointerType === 'touch') touch.wait = setTimeout(() => touch && start(), LONG_PRESS);
      },
      pointermove: event => {
        if (active) {
          update({ px: event.clientX, py: event.clientY });
          return;
        }
        if (!touch || event.pointerId !== touch.pointer) return;
        if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) <= THRESHOLD) return;
        if (touch.wait) {
          release();
          return;
        }
        start();
        update({ px: event.clientX, py: event.clientY });
      },
      pointerup: () => { if (active) finish(true); release(); },
      pointercancel: () => { if (active) finish(false); release(); },
      keydown: event => { if (event.key === 'Escape' && active) finish(false); },
      touchmove: event => { if (active) event.preventDefault(); },
      contextmenu: event => { if (active || touch?.wait) event.preventDefault(); },
      dragstart: event => event.preventDefault(),
      click: event => {
        if (!swallowClick) return;
        event.preventDefault();
        event.stopPropagation();
      },
    };
    const options = name => (name === 'touchmove' ? { passive: false } : name === 'click');
    Object.entries(listeners).forEach(([name, listener]) => window.addEventListener(name, listener, options(name)));
    return () => {
      release();
      cancelAnimationFrame(frame);
      document.body.classList.remove('llevando');
      Object.entries(listeners).forEach(([name, listener]) => window.removeEventListener(name, listener, options(name)));
    };
  }, [scroller]);

  return drag;
}
