export type WhitePieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

// Black "pieces" are the portfolio items you capture to reveal their card
export type BlackPieceType =
  | 'ezmail'
  | 'dropfinder'
  | 'github'
  | 'linkedin'
  | 'profile'
  | 'cryptoKraker'
  | 'chess'
  | 'folio'
  | 'liftature';

export type PieceType = WhitePieceType | BlackPieceType;

export type Piece =
  | { type: WhitePieceType; moved: boolean; color: 'white' }
  | { type: BlackPieceType; moved: boolean; color: 'black' };

export type Board = (Piece | null)[][];

// r 0 is White's back rank, c 0 is the a-file
export type Square = { r: number; c: number };

export const sameSquare = (a: Square | null, b: Square | null) =>
  !!a && !!b && a.r === b.r && a.c === b.c;

const FILES = 'abcdefgh';
export const squareName = ({ r, c }: Square) => `${FILES[c]}${r + 1}`;

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(p => (p ? { ...p } : null)));
}

function onBoard({ r, c }: Square) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

const BACK_RANK: WhitePieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

const BLACK_PLACEMENTS: { r: number; c: number; type: BlackPieceType }[] = [
  { r: 6, c: 3, type: 'dropfinder' },
  { r: 5, c: 5, type: 'ezmail' },
  { r: 7, c: 6, type: 'github' },
  { r: 6, c: 1, type: 'linkedin' },
  { r: 4, c: 2, type: 'profile' },
  { r: 4, c: 7, type: 'cryptoKraker' },
  { r: 2, c: 4, type: 'chess' },
  { r: 3, c: 1, type: 'folio' },
  { r: 3, c: 6, type: 'liftature' },
];

export const BLACK_PIECE_COUNT = BLACK_PLACEMENTS.length;

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array<Piece | null>(8).fill(null));
  BACK_RANK.forEach((type, c) => {
    board[0][c] = { type, moved: false, color: 'white' };
    board[1][c] = { type: 'pawn', moved: false, color: 'white' };
  });
  for (const { r, c, type } of BLACK_PLACEMENTS) {
    board[r][c] = { type, moved: false, color: 'black' };
  }
  return board;
}

export function doMove(board: Board, from: Square, to: Square): Board {
  const b2 = cloneBoard(board);
  const piece = b2[from.r][from.c]!;
  b2[from.r][from.c] = null;

  if (piece.type === 'king' && from.r === to.r && Math.abs(to.c - from.c) === 2) {
    // Castling: hop the rook over to the other side of the king
    const dir = to.c > from.c ? 1 : -1;
    const rookC = dir > 0 ? 7 : 0;
    const rook = b2[from.r][rookC]!;
    b2[from.r][rookC] = null;
    b2[from.r][to.c - dir] = { ...rook, moved: true };
    b2[to.r][to.c] = { ...piece, moved: true };
  } else if (piece.type === 'pawn' && to.r === 7) {
    b2[to.r][to.c] = { type: 'queen', moved: true, color: 'white' };
  } else {
    b2[to.r][to.c] = { ...piece, moved: true };
  }
  return b2;
}

// True if every square strictly between from and to (along a line) is empty
function pathClear(board: Board, from: Square, to: Square) {
  const stepR = Math.sign(to.r - from.r);
  const stepC = Math.sign(to.c - from.c);
  for (let r = from.r + stepR, c = from.c + stepC; r !== to.r || c !== to.c; r += stepR, c += stepC) {
    if (board[r][c]) return false;
  }
  return true;
}

/**
 * Determine if a move is legal. Only White moves, and it may only capture
 * Black pieces; pawns capture diagonally.
 */
export function isLegalMove(board: Board, from: Square, to: Square): boolean {
  if (!onBoard(from) || !onBoard(to) || sameSquare(from, to)) return false;

  const piece = board[from.r][from.c];
  if (!piece || piece.color !== 'white') return false;

  const dest = board[to.r][to.c];
  if (dest && dest.color !== 'black') return false;

  const dr = to.r - from.r, dc = to.c - from.c;
  const ady = Math.abs(dr), adx = Math.abs(dc);
  const straight = dr === 0 || dc === 0;
  const diagonal = ady === adx;

  switch (piece.type) {
    case 'pawn':
      if (dr === 1 && dc === 0) return !dest;
      if (from.r === 1 && dr === 2 && dc === 0) return !dest && !board[2][from.c];
      return dr === 1 && adx === 1 && !!dest;

    case 'rook':
      return straight && pathClear(board, from, to);

    case 'bishop':
      return diagonal && pathClear(board, from, to);

    case 'queen':
      return (straight || diagonal) && pathClear(board, from, to);

    case 'knight':
      return (ady === 2 && adx === 1) || (ady === 1 && adx === 2);

    case 'king': {
      if (ady <= 1 && adx <= 1) return true;
      // Castling
      if (piece.moved || from.r !== 0 || from.c !== 4 || dr !== 0 || adx !== 2) return false;
      const rookSq = { r: 0, c: to.c > from.c ? 7 : 0 };
      const rook = board[rookSq.r][rookSq.c];
      return rook?.type === 'rook' && !rook.moved && pathClear(board, from, rookSq);
    }
  }
}

export function legalMoves(board: Board, from: Square): Square[] {
  const moves: Square[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (isLegalMove(board, from, { r, c })) moves.push({ r, c });
    }
  }
  return moves;
}
