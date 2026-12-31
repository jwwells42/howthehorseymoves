import { describe, it, expect } from 'vitest';
import {
  squareToCoords,
  coordsToSquare,
  parseFen,
  createBoardState,
  boardToKey,
  EMPTY_BOARD,
  type SquareId,
} from './types';
import { getValidMoves } from './moves';
import {
  isSquareAttacked,
  isInCheck,
  isCheckmate,
  isStalemate,
  getLegalMoves,
  getAllLegalMoves,
  hasLegalMoves,
} from './attacks';
import { parseSan, applyMove, parseGamePgn, extractMainLine } from './pgn';
import { pickBotMove, BOT_SPECS, BOT_LADDER } from './bot';

/* ── Helpers ─────────────────────────────────────────────────── */

function board(fen: string) {
  const { placements, castlingRights, enPassantSquare } = parseFen(fen);
  return createBoardState(placements, { castlingRights, enPassantSquare });
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/* ── types.ts ────────────────────────────────────────────────── */

describe('squareToCoords / coordsToSquare', () => {
  it('converts a1 correctly (bottom-left from White perspective)', () => {
    expect(squareToCoords('a1')).toEqual([0, 7]);
  });
  it('converts h8 correctly (top-right)', () => {
    expect(squareToCoords('h8')).toEqual([7, 0]);
  });
  it('converts e4 correctly (center)', () => {
    expect(squareToCoords('e4')).toEqual([4, 4]);
  });
  it('round-trips all 64 squares', () => {
    for (let f = 0; f < 8; f++) {
      for (let r = 0; r < 8; r++) {
        const sq = coordsToSquare(f, r);
        expect(sq).not.toBeNull();
        expect(squareToCoords(sq!)).toEqual([f, r]);
      }
    }
  });
  it('returns null for off-board coordinates', () => {
    expect(coordsToSquare(-1, 0)).toBeNull();
    expect(coordsToSquare(8, 0)).toBeNull();
    expect(coordsToSquare(0, -1)).toBeNull();
    expect(coordsToSquare(0, 8)).toBeNull();
  });
});

describe('parseFen', () => {
  it('parses the starting position', () => {
    const { placements } = parseFen(START_FEN);
    expect(placements).toHaveLength(32);
  });
  it('parses piece placement only (no game state)', () => {
    const { placements, castlingRights, enPassantSquare } = parseFen('8/8/8/8/8/8/8/K6k');
    expect(placements).toHaveLength(2);
    expect(castlingRights).toBeUndefined();
    expect(enPassantSquare).toBeUndefined();
  });
  it('parses castling rights', () => {
    const { castlingRights } = parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(castlingRights).toEqual({ K: true, Q: true, k: true, q: true });
  });
  it('parses partial castling rights', () => {
    const { castlingRights } = parseFen('r3k2r/8/8/8/8/8/8/R3K2R w Kq - 0 1');
    expect(castlingRights).toEqual({ K: true, Q: false, k: false, q: true });
  });
  it('parses en passant square', () => {
    const { enPassantSquare } = parseFen('8/8/8/2k5/3pP3/8/8/4K3 b - e3 0 1');
    expect(enPassantSquare).toBe('e3');
  });
  it('handles empty board', () => {
    const { placements } = parseFen('8/8/8/8/8/8/8/8');
    expect(placements).toHaveLength(0);
  });
});

describe('createBoardState', () => {
  it('creates a board from placements', () => {
    const b = createBoardState([
      { piece: 'K', color: 'w', square: 'e1' },
      { piece: 'K', color: 'b', square: 'e8' },
    ]);
    expect(b.pieces.size).toBe(2);
    expect(b.pieces.get('e1')).toEqual({ piece: 'K', color: 'w' });
    expect(b.pieces.get('e8')).toEqual({ piece: 'K', color: 'b' });
  });
  it('EMPTY_BOARD has no pieces', () => {
    expect(EMPTY_BOARD.pieces.size).toBe(0);
  });
});

describe('boardToKey', () => {
  it('produces the same key for the same position', () => {
    const b = board(START_FEN);
    expect(boardToKey(b, 'w')).toBe(boardToKey(b, 'w'));
  });
  it('produces different keys for different sides to move', () => {
    const b = board(START_FEN);
    expect(boardToKey(b, 'w')).not.toBe(boardToKey(b, 'b'));
  });
  it('produces different keys for different positions', () => {
    const b1 = board(START_FEN);
    const b2 = board('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    expect(boardToKey(b1, 'w')).not.toBe(boardToKey(b2, 'b'));
  });
});

/* ── moves.ts ────────────────────────────────────────────────── */

describe('getValidMoves — Rook', () => {
  it('moves along ranks and files on an empty board', () => {
    const b = board('8/8/8/8/8/8/8/R7');
    const moves = getValidMoves('R', 'a1', b, 'w');
    // 7 squares along rank 1 + 7 squares along file a = 14
    expect(moves).toHaveLength(14);
    expect(moves).toContain('a8');
    expect(moves).toContain('h1');
  });
  it('is blocked by friendly pieces', () => {
    const b = board('8/8/8/8/8/8/P7/R7');
    const moves = getValidMoves('R', 'a1', b, 'w');
    expect(moves).not.toContain('a2');
    expect(moves).not.toContain('a3');
  });
  it('can capture enemy pieces but not jump past them', () => {
    const b = board('8/8/8/8/8/8/p7/R7');
    const moves = getValidMoves('R', 'a1', b, 'w');
    expect(moves).toContain('a2'); // capture
    expect(moves).not.toContain('a3'); // blocked
  });
});

describe('getValidMoves — Bishop', () => {
  it('moves along diagonals', () => {
    const b = board('8/8/8/8/8/8/8/B7');
    const moves = getValidMoves('B', 'a1', b, 'w');
    expect(moves).toHaveLength(7); // a1-h8 diagonal
    expect(moves).toContain('h8');
  });
  it('stays on its starting color', () => {
    const b = board('8/8/8/8/8/8/8/B7');
    const moves = getValidMoves('B', 'a1', b, 'w');
    // a1 is a dark square; all reachable squares must be dark
    for (const m of moves) {
      const [f, r] = squareToCoords(m as SquareId);
      expect((f + r) % 2).toBe((0 + 7) % 2); // same parity as a1
    }
  });
});

describe('getValidMoves — Queen', () => {
  it('combines rook and bishop moves', () => {
    const b = board('8/8/8/8/8/8/8/Q7');
    const moves = getValidMoves('Q', 'a1', b, 'w');
    // 7 (rank) + 7 (file) + 7 (diagonal) = 21
    expect(moves).toHaveLength(21);
  });
});

describe('getValidMoves — Knight', () => {
  it('has 8 moves from the center of an empty board', () => {
    const b = board('8/8/8/8/8/8/8/8');
    const bWithKnight = createBoardState([{ piece: 'N', color: 'w', square: 'd4' }]);
    const moves = getValidMoves('N', 'd4', bWithKnight, 'w');
    expect(moves).toHaveLength(8);
  });
  it('has 2 moves from a corner', () => {
    const b = createBoardState([{ piece: 'N', color: 'w', square: 'a1' }]);
    const moves = getValidMoves('N', 'a1', b, 'w');
    expect(moves).toHaveLength(2);
    expect(moves).toContain('b3');
    expect(moves).toContain('c2');
  });
  it('can jump over pieces', () => {
    const b = board('8/8/8/8/8/2P1P3/8/3N4');
    const moves = getValidMoves('N', 'd1', b, 'w');
    // Knight on d1 surrounded by pawns on c2 and e2 can still jump out
    expect(moves.length).toBeGreaterThan(0);
  });
});

describe('getValidMoves — King', () => {
  it('has 8 moves from the center of an empty board', () => {
    const b = createBoardState([{ piece: 'K', color: 'w', square: 'd4' }]);
    const moves = getValidMoves('K', 'd4', b, 'w');
    expect(moves).toHaveLength(8);
  });
  it('has 3 moves from a corner', () => {
    const b = createBoardState([{ piece: 'K', color: 'w', square: 'a1' }]);
    const moves = getValidMoves('K', 'a1', b, 'w');
    expect(moves).toHaveLength(3);
  });
});

describe('getValidMoves — Pawn', () => {
  it('white pawn on starting rank can move 1 or 2 forward', () => {
    const b = createBoardState([{ piece: 'P', color: 'w', square: 'e2' }]);
    const moves = getValidMoves('P', 'e2', b, 'w');
    expect(moves).toContain('e3');
    expect(moves).toContain('e4');
    expect(moves).toHaveLength(2);
  });
  it('white pawn not on starting rank can only move 1 forward', () => {
    const b = createBoardState([{ piece: 'P', color: 'w', square: 'e3' }]);
    const moves = getValidMoves('P', 'e3', b, 'w');
    expect(moves).toContain('e4');
    expect(moves).not.toContain('e5');
    expect(moves).toHaveLength(1);
  });
  it('black pawn moves in the opposite direction', () => {
    const b = createBoardState([{ piece: 'P', color: 'b', square: 'e7' }]);
    const moves = getValidMoves('P', 'e7', b, 'b');
    expect(moves).toContain('e6');
    expect(moves).toContain('e5');
  });
  it('can capture diagonally', () => {
    const b = board('8/8/8/3p4/2P5/8/8/4K3');
    const moves = getValidMoves('P', 'c4', b, 'w');
    expect(moves).toContain('d5'); // capture
  });
  it('cannot move forward into an occupied square', () => {
    const b = board('8/8/8/8/8/4p3/4P3/8');
    const moves = getValidMoves('P', 'e2', b, 'w');
    expect(moves).not.toContain('e3');
    expect(moves).not.toContain('e4');
  });
  it('can capture en passant', () => {
    const b = board('8/8/8/2k5/3pP3/8/8/4K3 b - e3 0 1');
    // Black pawn on d4, white just played e2-e4, en passant square is e3
    const moves = getValidMoves('P', 'd4', b, 'b');
    expect(moves).toContain('e3');
  });
});

describe('getValidMoves — Castling', () => {
  it('white can castle kingside when path is clear and safe', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const moves = getValidMoves('K', 'e1', b, 'w');
    expect(moves).toContain('g1'); // kingside
    expect(moves).toContain('c1'); // queenside
  });
  it('cannot castle through check', () => {
    // Black rook on f8 attacks f1, so white cannot castle kingside
    const b = board('4kr2/8/8/8/8/8/8/4K2R w K - 0 1');
    const moves = getValidMoves('K', 'e1', b, 'w');
    expect(moves).not.toContain('g1');
  });
  it('cannot castle out of check', () => {
    // Black rook on e8 attacks e1
    const b = board('4r3/8/8/8/8/8/8/4K2R w K - 0 1');
    const moves = getValidMoves('K', 'e1', b, 'w');
    expect(moves).not.toContain('g1');
    expect(moves).not.toContain('c1');
  });
  it('cannot castle when rights are lost', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1');
    const moves = getValidMoves('K', 'e1', b, 'w');
    expect(moves).not.toContain('g1');
    expect(moves).not.toContain('c1');
  });
});

/* ── attacks.ts ──────────────────────────────────────────────── */

describe('isSquareAttacked', () => {
  it('detects rook attack along a file', () => {
    const b = board('8/8/8/8/8/8/8/R3K3');
    expect(isSquareAttacked('a8', 'w', b)).toBe(true);
  });
  it('detects bishop attack along a diagonal', () => {
    const b = board('8/8/8/8/8/8/8/B3K3');
    expect(isSquareAttacked('h8', 'w', b)).toBe(true);
  });
  it('detects knight attack', () => {
    const b = createBoardState([
      { piece: 'N', color: 'w', square: 'd4' },
      { piece: 'K', color: 'b', square: 'h8' },
    ]);
    expect(isSquareAttacked('f5', 'w', b)).toBe(true);
    expect(isSquareAttacked('f3', 'w', b)).toBe(true);
    expect(isSquareAttacked('e6', 'w', b)).toBe(true);
    expect(isSquareAttacked('d5', 'w', b)).toBe(false); // knights don't attack straight
  });
  it('detects pawn attack (white pawn attacks diagonally forward)', () => {
    const b = createBoardState([
      { piece: 'P', color: 'w', square: 'e4' },
      { piece: 'K', color: 'b', square: 'e8' },
    ]);
    expect(isSquareAttacked('d5', 'w', b)).toBe(true);
    expect(isSquareAttacked('f5', 'w', b)).toBe(true);
    expect(isSquareAttacked('e5', 'w', b)).toBe(false); // pawns don't attack straight
  });
  it('detects king attack on adjacent squares', () => {
    const b = createBoardState([
      { piece: 'K', color: 'w', square: 'e4' },
      { piece: 'K', color: 'b', square: 'e8' },
    ]);
    expect(isSquareAttacked('d5', 'w', b)).toBe(true);
    expect(isSquareAttacked('e6', 'w', b)).toBe(false);
  });
  it('returns false when no piece attacks', () => {
    const b = board(START_FEN);
    expect(isSquareAttacked('e4', 'w', b)).toBe(false);
  });
  it('sliding attacks are blocked by pieces', () => {
    const b = board('8/8/8/8/8/8/4P3/R3K3');
    // White pawn on e2 blocks the rook on a1 from attacking e2's file beyond
    expect(isSquareAttacked('e8', 'w', b)).toBe(false);
  });
});

describe('isInCheck', () => {
  it('detects check from a rook', () => {
    const b = board('4r3/8/8/8/8/8/8/4K3');
    expect(isInCheck('w', b)).toBe(true);
  });
  it('returns false when king is safe', () => {
    const b = board(START_FEN);
    expect(isInCheck('w', b)).toBe(false);
    expect(isInCheck('b', b)).toBe(false);
  });
  it('detects check from a knight', () => {
    const b = createBoardState([
      { piece: 'K', color: 'w', square: 'e1' },
      { piece: 'N', color: 'b', square: 'f3' },
    ]);
    expect(isInCheck('w', b)).toBe(true);
  });
});

describe('isCheckmate', () => {
  it('detects fool\'s mate', () => {
    // 1. f3 e5 2. g4 Qh4#
    const b = board('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR');
    expect(isCheckmate('w', b)).toBe(true);
  });
  it('detects back-rank mate', () => {
    const b = board('R5k1/5ppp/8/8/8/8/8/6K1');
    expect(isCheckmate('b', b)).toBe(true);
  });
  it('returns false when king can escape', () => {
    const b = board('4r3/8/8/8/8/8/8/4K3');
    expect(isCheckmate('w', b)).toBe(false); // king can move to d1 or f1
  });
});

describe('isStalemate', () => {
  it('detects classic stalemate (black king in corner, white queen nearby)', () => {
    // Black king on a8, white king on c7, white queen on b6 — black has no moves but is not in check
    const b = board('k7/2K5/1Q6/8/8/8/8/8');
    expect(isStalemate('b', b)).toBe(true);
    expect(isCheckmate('b', b)).toBe(false);
  });
  it('returns false when the side has legal moves', () => {
    const b = board(START_FEN);
    expect(isStalemate('w', b)).toBe(false);
  });
});

describe('getLegalMoves', () => {
  it('filters out moves that leave the king in check', () => {
    // White king on e1, white rook on e2, black rook on e8.
    // The rook on e2 is pinned — it can only move along the e-file.
    const b = board('4r3/8/8/8/8/8/4R3/4K3');
    const moves = getLegalMoves('e2', b, 'w');
    // Rook can move along e-file (e3-e7, capture e8) but not horizontally
    expect(moves).not.toContain('d2');
    expect(moves).not.toContain('f2');
    expect(moves).toContain('e8'); // capture the checking rook
  });
  it('returns empty for opponent pieces', () => {
    const b = board(START_FEN);
    const moves = getLegalMoves('e7', b, 'w'); // black pawn, white to move
    expect(moves).toHaveLength(0);
  });
  it('returns empty for empty squares', () => {
    const b = board(START_FEN);
    const moves = getLegalMoves('e4', b, 'w');
    expect(moves).toHaveLength(0);
  });
});

describe('getAllLegalMoves', () => {
  it('returns 20 moves for white at the start', () => {
    const b = board(START_FEN);
    const moves = getAllLegalMoves('w', b);
    expect(moves).toHaveLength(20);
  });
  it('returns 20 moves for black at the start', () => {
    const b = board(START_FEN);
    const moves = getAllLegalMoves('b', b);
    expect(moves).toHaveLength(20);
  });
});

describe('hasLegalMoves', () => {
  it('returns true at the starting position', () => {
    const b = board(START_FEN);
    expect(hasLegalMoves('w', b)).toBe(true);
  });
  it('returns false when checkmated', () => {
    const b = board('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR');
    expect(hasLegalMoves('w', b)).toBe(false);
  });
});

/* ── pgn.ts ──────────────────────────────────────────────────── */

describe('parseSan', () => {
  it('parses a simple pawn move', () => {
    const b = board(START_FEN);
    const result = parseSan('e4', b, 'w');
    expect(result.from).toBe('e2');
    expect(result.to).toBe('e4');
  });
  it('parses a knight move', () => {
    const b = board(START_FEN);
    const result = parseSan('Nf3', b, 'w');
    expect(result.from).toBe('g1');
    expect(result.to).toBe('f3');
  });
  it('parses a capture', () => {
    const b = board('8/8/8/3p4/4P3/8/8/4K3');
    const result = parseSan('exd5', b, 'w');
    expect(result.from).toBe('e4');
    expect(result.to).toBe('d5');
  });
  it('parses castling kingside', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const result = parseSan('O-O', b, 'w');
    expect(result.from).toBe('e1');
    expect(result.to).toBe('g1');
  });
  it('parses castling queenside', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const result = parseSan('O-O-O', b, 'w');
    expect(result.from).toBe('e1');
    expect(result.to).toBe('c1');
  });
  it('parses promotion', () => {
    const b = board('8/4P3/8/8/8/8/8/4K3');
    const result = parseSan('e8=Q', b, 'w');
    expect(result.from).toBe('e7');
    expect(result.to).toBe('e8');
    expect(result.promotion).toBe('Q');
  });
  it('strips check and mate symbols', () => {
    const b = board('8/8/8/8/8/8/4R3/4K3');
    const result = parseSan('Re8+', b, 'w');
    expect(result.to).toBe('e8');
  });
  it('handles disambiguation by file', () => {
    // Two knights can reach d2: b1 and f3... let's use rooks on a1 and h1 both reaching d1
    const b = board('8/8/8/8/8/8/8/R2K3R');
    // Rooks on a1 and h1, king on d1 — wait, king is in the way.
    // Use a different setup: rooks on a1 and a5, both can reach a3
    const b2 = board('8/8/8/R7/8/8/8/R3K3');
    const result = parseSan('R1a3', b2, 'w');
    expect(result.from).toBe('a1');
    expect(result.to).toBe('a3');
  });
});

describe('applyMove', () => {
  it('moves a piece', () => {
    const b = board(START_FEN);
    const after = applyMove(b, 'e2', 'e4');
    expect(after.pieces.get('e2')).toBeUndefined();
    expect(after.pieces.get('e4')).toEqual({ piece: 'P', color: 'w' });
  });
  it('handles captures', () => {
    const b = board('8/8/8/3p4/4P3/8/8/4K3');
    const after = applyMove(b, 'e4', 'd5');
    expect(after.pieces.get('e4')).toBeUndefined();
    expect(after.pieces.get('d5')).toEqual({ piece: 'P', color: 'w' });
  });
  it('handles castling kingside (moves the rook)', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const after = applyMove(b, 'e1', 'g1');
    expect(after.pieces.get('g1')).toEqual({ piece: 'K', color: 'w' });
    expect(after.pieces.get('f1')).toEqual({ piece: 'R', color: 'w' });
    expect(after.pieces.get('e1')).toBeUndefined();
    expect(after.pieces.get('h1')).toBeUndefined();
  });
  it('handles castling queenside (moves the rook)', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const after = applyMove(b, 'e1', 'c1');
    expect(after.pieces.get('c1')).toEqual({ piece: 'K', color: 'w' });
    expect(after.pieces.get('d1')).toEqual({ piece: 'R', color: 'w' });
    expect(after.pieces.get('a1')).toBeUndefined();
  });
  it('handles en passant capture', () => {
    const b = board('8/8/8/2k5/3pP3/8/8/4K3 b - e3 0 1');
    const after = applyMove(b, 'd4', 'e3');
    expect(after.pieces.get('d4')).toBeUndefined();
    expect(after.pieces.get('e3')).toEqual({ piece: 'P', color: 'b' });
    expect(after.pieces.get('e4')).toBeUndefined(); // captured pawn removed
  });
  it('handles promotion', () => {
    const b = board('8/4P3/8/8/8/8/8/4K3');
    const after = applyMove(b, 'e7', 'e8', 'Q');
    expect(after.pieces.get('e8')).toEqual({ piece: 'Q', color: 'w' });
  });
  it('updates castling rights when king moves', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const after = applyMove(b, 'e1', 'e2');
    expect(after.castlingRights?.K).toBe(false);
    expect(after.castlingRights?.Q).toBe(false);
    expect(after.castlingRights?.k).toBe(true);
    expect(after.castlingRights?.q).toBe(true);
  });
  it('updates castling rights when rook moves', () => {
    const b = board('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const after = applyMove(b, 'h1', 'h2');
    expect(after.castlingRights?.K).toBe(false);
    expect(after.castlingRights?.Q).toBe(true);
  });
  it('sets en passant square on double pawn push', () => {
    const b = board(START_FEN);
    const after = applyMove(b, 'e2', 'e4');
    expect(after.enPassantSquare).toBe('e3');
  });
  it('clears en passant square on non-pawn moves', () => {
    const b = board('8/8/8/2k5/3pP3/8/8/4K3 b - e3 0 1');
    const after = applyMove(b, 'e1', 'e2');
    expect(after.enPassantSquare).toBeUndefined();
  });
});

describe('parseGamePgn + extractMainLine', () => {
  it('parses a simple game', () => {
    const tree = parseGamePgn('1. e4 e5 2. Nf3 Nc6');
    const { moves, positions } = extractMainLine(tree);
    expect(moves).toHaveLength(4);
    expect(moves[0].san).toBe('e4');
    expect(moves[1].san).toBe('e5');
    expect(moves[2].san).toBe('Nf3');
    expect(moves[3].san).toBe('Nc6');
    expect(positions).toHaveLength(5); // start + 4 moves
  });
  it('parses fool\'s mate', () => {
    const tree = parseGamePgn('1. f3 e5 2. g4 Qh4#');
    const { moves, positions } = extractMainLine(tree);
    expect(moves).toHaveLength(4);
    const finalBoard = positions[positions.length - 1];
    expect(isCheckmate('w', finalBoard)).toBe(true);
  });
  it('handles comments', () => {
    const tree = parseGamePgn('1. e4 {best by test} e5');
    const { moves } = extractMainLine(tree);
    expect(moves[0].comment).toBe('best by test');
  });
  it('handles NAGs', () => {
    const tree = parseGamePgn('1. e4! e5');
    const { moves } = extractMainLine(tree);
    expect(moves[0].nag).toBe('!');
  });
  it('handles variations', () => {
    const tree = parseGamePgn('1. e4 e5 (1... c5) 2. Nf3');
    const { moves } = extractMainLine(tree);
    // Main line: e4, e5, Nf3
    expect(moves).toHaveLength(3);
    expect(moves[0].san).toBe('e4');
    expect(moves[1].san).toBe('e5');
    expect(moves[2].san).toBe('Nf3');
    // The variation should be a child of the e4 node
    expect(tree.children[0].children.length).toBeGreaterThanOrEqual(1);
  });
  it('parses from a custom FEN', () => {
    const tree = parseGamePgn('1. e4', '8/8/8/8/8/8/4P3/4K3 w - - 0 1');
    const { moves } = extractMainLine(tree);
    expect(moves[0].from).toBe('e2');
    expect(moves[0].to).toBe('e4');
  });
});

/* ── bot.ts ──────────────────────────────────────────────────── */

describe('bot — configuration', () => {
  it('has 14 rungs on the ladder', () => {
    expect(BOT_LADDER).toHaveLength(14);
  });
  it('each rung has a spec', () => {
    for (const level of BOT_LADDER) {
      expect(BOT_SPECS[level]).toBeDefined();
      expect(BOT_SPECS[level].level).toBe(level);
    }
  });
  it('rungs are numbered 1-14 in order', () => {
    BOT_LADDER.forEach((level, i) => {
      expect(BOT_SPECS[level].rung).toBe(i + 1);
    });
  });
});

describe('pickBotMove', () => {
  it('returns null when there are no legal moves (checkmate)', () => {
    const b = board('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR');
    expect(pickBotMove(b, 'w', 'random')).toBeNull();
  });
  it('returns null when there are no legal moves (stalemate)', () => {
    const b = board('k7/2K5/1Q6/8/8/8/8/8');
    expect(pickBotMove(b, 'b', 'random')).toBeNull();
  });
  it('random bot returns a legal move', () => {
    const b = board(START_FEN);
    const move = pickBotMove(b, 'w', 'random');
    expect(move).not.toBeNull();
    const legal = getAllLegalMoves('w', b);
    expect(legal.some((m) => m.from === move!.from && m.to === move!.to)).toBe(true);
  });
  it('greedy bot takes a free queen', () => {
    // White queen on d1, black queen on d8 undefended, white rook on d7 can take it
    // Actually simpler: white rook on a1, black queen on a8 undefended
    const b = board('q3k3/8/8/8/8/8/8/R3K3');
    const move = pickBotMove(b, 'w', 'greedy');
    expect(move).not.toBeNull();
    expect(move!.to).toBe('a8'); // takes the queen
  });
  it('greedy bot takes the most valuable piece', () => {
    // White rook on d1 can capture black queen on d8 (file d) or black pawn on h1 (rank 1).
    // Queen (9) > pawn (1), so greedy picks the queen.
    const b = createBoardState([
      { piece: 'R', color: 'w', square: 'd1' },
      { piece: 'K', color: 'w', square: 'e1' },
      { piece: 'Q', color: 'b', square: 'd8' },
      { piece: 'P', color: 'b', square: 'h1' },
      { piece: 'K', color: 'b', square: 'e8' },
    ]);
    const move = pickBotMove(b, 'w', 'greedy');
    expect(move).not.toBeNull();
    expect(move!.to).toBe('d8'); // queen (9) > pawn (1)
  });
  it('every bot level returns a legal move from the starting position', () => {
    const b = board(START_FEN);
    const legal = getAllLegalMoves('w', b);
    for (const level of BOT_LADDER) {
      const move = pickBotMove(b, 'w', level);
      expect(move).not.toBeNull();
      expect(legal.some((m) => m.from === move!.from && m.to === move!.to)).toBe(true);
    }
  });
  it('every bot level returns a legal move for black', () => {
    const b = board(START_FEN);
    const legal = getAllLegalMoves('b', b);
    for (const level of BOT_LADDER) {
      const move = pickBotMove(b, 'b', level);
      expect(move).not.toBeNull();
      expect(legal.some((m) => m.from === move!.from && m.to === move!.to)).toBe(true);
    }
  });
  it('basic bot finds mate in 1', () => {
    // White queen on h5, black king on e8, white bishop on c4 — Qxf7#
    // Actually simpler: white queen on g7, black king on h8 — but need to set up properly.
    // Back-rank: white rook on a1, black king on g8 with pawns f7,g7,h7, white rook can go to a8#
    const b = board('6k1/5ppp/8/8/8/8/8/R5K1');
    const move = pickBotMove(b, 'w', 'basic');
    expect(move).not.toBeNull();
    // The basic bot should find Ra8#
    const after = applyMove(b, move!.from, move!.to);
    expect(isCheckmate('b', after)).toBe(true);
  });
});
