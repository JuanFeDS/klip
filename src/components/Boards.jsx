import Cover from './Cover';
import Icon from './Icon';
import { count } from '../utils/visuals';

export default function Boards({ boards, boxes, tabsOf, openId, matching, drag, front, zoneRef, canvasWidth, onOpen, onAdd, onBroken }) {
  return (
    <div className="tableros" aria-label="Tableros" ref={zoneRef}>
      <div className="lienzo" style={{ width: canvasWidth }}>
        {boards.map(board => {
          const box = boxes.get(board.id);
          const tabs = tabsOf(board.id);
          const lifted = drag?.type === 'board' && drag.id === board.id;
          const classes = [
            'tablero',
            box.height > box.width * 1.02 && 'alta',
            openId === board.id && 'actual',
            matching && !matching.has(board.id) && 'apagado',
            drag?.over === board.id && 'recibe',
            lifted && 'llevado',
          ].filter(Boolean).join(' ');
          return (
            <div
              key={board.id}
              className={classes}
              data-tablero={board.id}
              style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.width, height: box.height, zIndex: lifted ? 999 : front.indexOf(board.id) + 2 }}
            >
              <button className="abrir" onClick={() => onOpen(board.id)}>
                <Cover tabs={tabs} color={board.color} onBroken={onBroken} />
                <span className="rotulo">
                  <b>{board.name}</b>
                  <span>{count(tabs.length, 'pestaña', 'pestañas')}</span>
                </span>
              </button>
              <button className="mas" title={`Pegar URLs en ${board.name}`} aria-label={`Pegar URLs en ${board.name}`} onClick={() => onAdd(board.id)}>
                <Icon name="plus" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
