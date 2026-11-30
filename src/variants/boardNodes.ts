export type BoardNodeId =
  | 'escribir'
  | 'ordenar'
  | 'encontrar'
  | 'conectar'
  | 'film'
  | 'manifiesto'
  | 'descargar';

export type BoardView = 'inicio' | 'app' | 'grafo' | 'film' | 'notas' | 'descargar' | 'libre';

export type BoardNode = {
  id: BoardNodeId;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
};

export type Camera = { x: number; y: number; k: number };

/** Hero is not a framed card; its center is the world origin. */
export const HERO = { x: -390, y: -350, w: 780, h: 660 };

export const BOARD_NODES: Record<BoardNodeId, BoardNode> = {
  escribir: { id: 'escribir', x: -1080, y: -560, w: 460, h: 400, rot: -2.4 },
  ordenar: { id: 'ordenar', x: 640, y: -590, w: 470, h: 410, rot: 2.1 },
  encontrar: { id: 'encontrar', x: -1090, y: 190, w: 460, h: 400, rot: 2.4 },
  conectar: { id: 'conectar', x: 650, y: 175, w: 500, h: 440, rot: -1.8 },
  film: { id: 'film', x: -390, y: 520, w: 780, h: 620, rot: 0.5 },
  manifiesto: { id: 'manifiesto', x: -1010, y: 880, w: 420, h: 310, rot: -1.4 },
  descargar: { id: 'descargar', x: 650, y: 930, w: 470, h: 340, rot: 1.5 },
};

export const WORLD = { x: -1180, y: -660, w: 2400, h: 2010 };

export const NODE_LIST = Object.values(BOARD_NODES);

export function nodeCenter(node: BoardNode) {
  return { x: node.x + node.w / 2, y: node.y + node.h / 2 };
}
