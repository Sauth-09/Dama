export type DamaColor = 'w' | 'b';
export type DamaPieceType = 'p' | 'k';
export type CaptureRule = 'max' | 'any';

export type DamaSquare =
  | 'a8' | 'b8' | 'c8' | 'd8' | 'e8' | 'f8' | 'g8' | 'h8'
  | 'a7' | 'b7' | 'c7' | 'd7' | 'e7' | 'f7' | 'g7' | 'h7'
  | 'a6' | 'b6' | 'c6' | 'd6' | 'e6' | 'f6' | 'g6' | 'h6'
  | 'a5' | 'b5' | 'c5' | 'd5' | 'e5' | 'f5' | 'g5' | 'h5'
  | 'a4' | 'b4' | 'c4' | 'd4' | 'e4' | 'f4' | 'g4' | 'h4'
  | 'a3' | 'b3' | 'c3' | 'd3' | 'e3' | 'f3' | 'g3' | 'h3'
  | 'a2' | 'b2' | 'c2' | 'd2' | 'e2' | 'f2' | 'g2' | 'h2'
  | 'a1' | 'b1' | 'c1' | 'd1' | 'e1' | 'f1' | 'g1' | 'h1';

export interface DamaPiece {
  color: DamaColor;
  type: DamaPieceType;
}

export interface DamaMove {
  color: DamaColor;
  piece: DamaPieceType;
  from: DamaSquare;
  to: DamaSquare;
  path: DamaSquare[];
  capturedSquares: DamaSquare[];
  capturedTypes: DamaPieceType[];
  promoted: boolean;
  isCapture: boolean;
  uci: string;
  notation: string;
}

export interface DamaMoveInput {
  from?: DamaSquare;
  to?: DamaSquare;
  path?: DamaSquare[];
  uci?: string;
}

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export function createInitialDamaFen(captureRule: CaptureRule = 'max'): string {
  return `8/pppppppp/pppppppp/8/8/PPPPPPPP/PPPPPPPP/8 w ${captureRule} 0 1`;
}

export const INITIAL_DAMA_FEN = createInitialDamaFen('max');

export function squareToCoords(sq: string): [number, number] {
  const fileIdx = FILES.indexOf(sq[0] as (typeof FILES)[number]);
  const rankIdx = RANKS.indexOf(sq[1] as (typeof RANKS)[number]);
  if (fileIdx < 0 || rankIdx < 0) {
    throw new Error(`Geçersiz kare: ${sq}`);
  }
  return [rankIdx, fileIdx];
}

export function coordsToSquare(row: number, col: number): DamaSquare {
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Geçersiz koordinat: (${row}, ${col})`);
  }
  return `${FILES[col]}${RANKS[row]}` as DamaSquare;
}

export function isValidSquare(sq: string): sq is DamaSquare {
  return sq.length === 2 && FILES.includes(sq[0] as (typeof FILES)[number]) && RANKS.includes(sq[1] as (typeof RANKS)[number]);
}

function cloneBoard(board: (DamaPiece | null)[][]): (DamaPiece | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function parseBoardPlacement(placement: string): (DamaPiece | null)[][] {
  const rows = placement.split('/');
  if (rows.length !== 8) {
    throw new Error(`Geçersiz Dama konumu: ${placement}`);
  }
  const board: (DamaPiece | null)[][] = [];
  for (let r = 0; r < 8; r++) {
    const rowArr: (DamaPiece | null)[] = [];
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') {
        const emptyCount = Number(ch);
        for (let k = 0; k < emptyCount; k++) rowArr.push(null);
      } else if (ch === 'p' || ch === 'k' || ch === 'P' || ch === 'K') {
        const color: DamaColor = ch === ch.toUpperCase() ? 'w' : 'b';
        const type: DamaPieceType = ch.toLowerCase() === 'k' ? 'k' : 'p';
        rowArr.push({ color, type });
      } else {
        throw new Error(`Geçersiz taş karakteri: ${ch}`);
      }
    }
    if (rowArr.length !== 8) {
      throw new Error(`Satır uzunluğu hatalı (${rows[r]}): ${placement}`);
    }
    board.push(rowArr);
  }
  return board;
}

export function serializeBoardPlacement(board: (DamaPiece | null)[][]): string {
  const parts: string[] = [];
  for (let r = 0; r < 8; r++) {
    let rowStr = '';
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (!cell) {
        empty++;
      } else {
        if (empty > 0) {
          rowStr += String(empty);
          empty = 0;
        }
        const ch = cell.type === 'k' ? 'k' : 'p';
        rowStr += cell.color === 'w' ? ch.toUpperCase() : ch;
      }
    }
    if (empty > 0) rowStr += String(empty);
    parts.push(rowStr);
  }
  return parts.join('/');
}

export function countPiecesOnBoard(board: (DamaPiece | null)[][]): {
  whiteMen: number;
  whiteDamas: number;
  blackMen: number;
  blackDamas: number;
  whiteTotal: number;
  blackTotal: number;
} {
  let whiteMen = 0;
  let whiteDamas = 0;
  let blackMen = 0;
  let blackDamas = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (!cell) continue;
      if (cell.color === 'w') {
        if (cell.type === 'k') whiteDamas++;
        else whiteMen++;
      } else {
        if (cell.type === 'k') blackDamas++;
        else blackMen++;
      }
    }
  }
  return {
    whiteMen,
    whiteDamas,
    blackMen,
    blackDamas,
    whiteTotal: whiteMen + whiteDamas,
    blackTotal: blackMen + blackDamas,
  };
}

interface CaptureChainNode {
  pathCoords: [number, number][];
  capturedCoords: [number, number][];
  capturedTypes: DamaPieceType[];
}

export class DamaGame {
  private _board: (DamaPiece | null)[][];
  private _turn: DamaColor;
  private _captureRule: CaptureRule;
  private _halfmoveClock: number;
  private _fullmoveNumber: number;
  private _positionCounts: Map<string, number>;
  private _undoStack: Array<{
    fen: string;
    move: DamaMove;
    posKey: string;
  }>;

  constructor(fen: string = INITIAL_DAMA_FEN, overrideRule?: CaptureRule) {
    const parsed = this.parseFenParts(fen, overrideRule);
    this._board = parsed.board;
    this._turn = parsed.turn;
    this._captureRule = parsed.captureRule;
    this._halfmoveClock = parsed.halfmoveClock;
    this._fullmoveNumber = parsed.fullmoveNumber;
    this._positionCounts = new Map();
    this._undoStack = [];
    this.incrementPositionCount(this.positionKey());
  }

  private parseFenParts(fen: string, overrideRule?: CaptureRule) {
    const tokens = fen.trim().split(/\s+/);
    if (tokens.length < 2) {
      throw new Error(`Geçersiz Dama FEN: ${fen}`);
    }
    const board = parseBoardPlacement(tokens[0]);
    const turn: DamaColor = tokens[1] === 'b' ? 'b' : 'w';
    const third = tokens[2];
    let captureRule: CaptureRule = overrideRule ?? 'max';
    let halfmoveClock = 0;
    let fullmoveNumber = 1;

    if (third === 'max' || third === 'any') {
      if (!overrideRule) captureRule = third;
      halfmoveClock = tokens[3] ? Math.max(0, Number.parseInt(tokens[3], 10) || 0) : 0;
      fullmoveNumber = tokens[4] ? Math.max(1, Number.parseInt(tokens[4], 10) || 1) : 1;
    } else {
      halfmoveClock = tokens[2] ? Math.max(0, Number.parseInt(tokens[2], 10) || 0) : 0;
      fullmoveNumber = tokens[3] ? Math.max(1, Number.parseInt(tokens[3], 10) || 1) : 1;
    }

    return { board, turn, captureRule, halfmoveClock, fullmoveNumber };
  }

  private positionKey(): string {
    return `${serializeBoardPlacement(this._board)} ${this._turn} ${this._captureRule}`;
  }

  private incrementPositionCount(key: string) {
    this._positionCounts.set(key, (this._positionCounts.get(key) ?? 0) + 1);
  }

  private decrementPositionCount(key: string) {
    const cur = this._positionCounts.get(key) ?? 0;
    if (cur <= 1) {
      this._positionCounts.delete(key);
    } else {
      this._positionCounts.set(key, cur - 1);
    }
  }

  load(fen: string, overrideRule?: CaptureRule) {
    const parsed = this.parseFenParts(fen, overrideRule);
    this._board = parsed.board;
    this._turn = parsed.turn;
    this._captureRule = parsed.captureRule;
    this._halfmoveClock = parsed.halfmoveClock;
    this._fullmoveNumber = parsed.fullmoveNumber;
    this._positionCounts.clear();
    this._undoStack = [];
    this.incrementPositionCount(this.positionKey());
  }

  fen(): string {
    return `${serializeBoardPlacement(this._board)} ${this._turn} ${this._captureRule} ${this._halfmoveClock} ${this._fullmoveNumber}`;
  }

  turn(): DamaColor {
    return this._turn;
  }

  captureRule(): CaptureRule {
    return this._captureRule;
  }

  halfmoveClock(): number {
    return this._halfmoveClock;
  }

  fullmoveNumber(): number {
    return this._fullmoveNumber;
  }

  board(): (DamaPiece | null)[][] {
    return cloneBoard(this._board);
  }

  get(sq: DamaSquare | string): DamaPiece | null {
    if (!isValidSquare(sq)) return null;
    const [r, c] = squareToCoords(sq);
    const cell = this._board[r][c];
    return cell ? { ...cell } : null;
  }

  counts() {
    return countPiecesOnBoard(this._board);
  }

  private findCapturesFrom(
    workBoard: (DamaPiece | null)[][],
    r: number,
    c: number,
    piece: DamaPiece,
    prevDir: [number, number] | null,
    pathCoords: [number, number][],
    capturedCoords: [number, number][],
    capturedTypes: DamaPieceType[],
    results: CaptureChainNode[],
  ) {
    const fwdDr = piece.color === 'w' ? -1 : 1;
    const dirs: [number, number][] =
      piece.type === 'k'
        ? [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ]
        : [
            [fwdDr, 0],
            [0, -1],
            [0, 1],
          ];

    let foundExtension = false;

    for (const [dr, dc] of dirs) {
      // Official Turkish Draughts rule: cannot reverse 180 degrees mid-capture sequence
      if (prevDir && dr === -prevDir[0] && dc === -prevDir[1]) {
        continue;
      }

      if (piece.type === 'p') {
        const er = r + dr;
        const ec = c + dc;
        const lr = r + 2 * dr;
        const lc = c + 2 * dc;
        if (lr < 0 || lr > 7 || lc < 0 || lc > 7) continue;

        const enemy = workBoard[er][ec];
        const landing = workBoard[lr][lc];
        if (!enemy || enemy.color === piece.color || landing !== null) continue;

        foundExtension = true;

        // Immediate piece removal during capture chain
        workBoard[r][c] = null;
        workBoard[er][ec] = null;
        workBoard[lr][lc] = piece;

        this.findCapturesFrom(
          workBoard,
          lr,
          lc,
          piece,
          [dr, dc],
          [...pathCoords, [lr, lc]],
          [...capturedCoords, [er, ec]],
          [...capturedTypes, enemy.type],
          results,
        );

        // Restore
        workBoard[lr][lc] = null;
        workBoard[er][ec] = enemy;
        workBoard[r][c] = piece;
      } else {
        // Dama (King) sliding capture
        let sr = r + dr;
        let sc = c + dc;
        while (sr >= 0 && sr <= 7 && sc >= 0 && sc <= 7 && workBoard[sr][sc] === null) {
          sr += dr;
          sc += dc;
        }
        if (sr < 0 || sr > 7 || sc < 0 || sc > 7) continue;

        const enemy = workBoard[sr][sc];
        if (!enemy || enemy.color === piece.color) continue;

        // Enumerate every consecutive empty square beyond enemy
        let lr = sr + dr;
        let lc = sc + dc;
        while (lr >= 0 && lr <= 7 && lc >= 0 && lc <= 7 && workBoard[lr][lc] === null) {
          foundExtension = true;

          workBoard[r][c] = null;
          workBoard[sr][sc] = null;
          workBoard[lr][lc] = piece;

          this.findCapturesFrom(
            workBoard,
            lr,
            lc,
            piece,
            [dr, dc],
            [...pathCoords, [lr, lc]],
            [...capturedCoords, [sr, sc]],
            [...capturedTypes, enemy.type],
            results,
          );

          workBoard[lr][lc] = null;
          workBoard[sr][sc] = enemy;
          workBoard[r][c] = piece;

          lr += dr;
          lc += dc;
        }
      }
    }

    if (!foundExtension && capturedCoords.length > 0) {
      results.push({
        pathCoords,
        capturedCoords,
        capturedTypes,
      });
    }
  }

  private buildMoveObject(
    piece: DamaPiece,
    pathCoords: [number, number][],
    capturedCoords: [number, number][],
    capturedTypes: DamaPieceType[],
  ): DamaMove {
    const path = pathCoords.map(([r, c]) => coordsToSquare(r, c));
    const from = path[0];
    const to = path[path.length - 1];
    const [endRow] = pathCoords[pathCoords.length - 1];
    const promoRow = piece.color === 'w' ? 0 : 7;
    const promoted = piece.type === 'p' && endRow === promoRow;
    const isCapture = capturedCoords.length > 0;
    const capturedSquares = capturedCoords.map(([r, c]) => coordsToSquare(r, c));
    const uci = path.join('-');
    const sep = isCapture ? 'x' : '-';
    const notation = `${path.join(sep)}${promoted ? 'D' : ''}`;

    return {
      color: piece.color,
      piece: piece.type,
      from,
      to,
      path,
      capturedSquares,
      capturedTypes,
      promoted,
      isCapture,
      uci,
      notation,
    };
  }

  /**
   * Generates all legal moves for the current side to move.
   * Respects `captureRule` ('max' requires maximum captured count; 'any' allows any complete capture chain).
   */
  moves(options?: { square?: DamaSquare }): DamaMove[] {
    const allCaptureMoves: DamaMove[] = [];
    const workBoard = cloneBoard(this._board);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this._board[r][c];
        if (!piece || piece.color !== this._turn) continue;
        const chains: CaptureChainNode[] = [];
        this.findCapturesFrom(workBoard, r, c, piece, null, [[r, c]], [], [], chains);
        for (const chain of chains) {
          allCaptureMoves.push(
            this.buildMoveObject(piece, chain.pathCoords, chain.capturedCoords, chain.capturedTypes),
          );
        }
      }
    }

    if (allCaptureMoves.length > 0) {
      let filtered = allCaptureMoves;
      if (this._captureRule === 'max') {
        let maxCount = 0;
        for (const m of allCaptureMoves) {
          if (m.capturedSquares.length > maxCount) {
            maxCount = m.capturedSquares.length;
          }
        }
        filtered = allCaptureMoves.filter((m) => m.capturedSquares.length === maxCount);
      }
      if (options?.square) {
        return filtered.filter((m) => m.from === options.square);
      }
      return filtered;
    }

    // No captures available: generate quiet orthogonal moves
    const quietMoves: DamaMove[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this._board[r][c];
        if (!piece || piece.color !== this._turn) continue;
        if (options?.square && coordsToSquare(r, c) !== options.square) continue;

        const fwdDr = piece.color === 'w' ? -1 : 1;
        const dirs: [number, number][] =
          piece.type === 'k'
            ? [
                [-1, 0],
                [1, 0],
                [0, -1],
                [0, 1],
              ]
            : [
                [fwdDr, 0],
                [0, -1],
                [0, 1],
              ];

        for (const [dr, dc] of dirs) {
          if (piece.type === 'p') {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7 && this._board[nr][nc] === null) {
              quietMoves.push(this.buildMoveObject(piece, [[r, c], [nr, nc]], [], []));
            }
          } else {
            let nr = r + dr;
            let nc = c + dc;
            while (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7 && this._board[nr][nc] === null) {
              quietMoves.push(this.buildMoveObject(piece, [[r, c], [nr, nc]], [], []));
              nr += dr;
              nc += dc;
            }
          }
        }
      }
    }

    return quietMoves;
  }

  hasMandatoryCapture(): boolean {
    const legal = this.moves();
    return legal.length > 0 && legal[0].isCapture;
  }

  /**
   * Resolves a move input (`uci`, `path`, or `{from, to}`) against legal moves.
   * Throws an Error if illegal or ambiguous.
   */
  resolveMove(input: DamaMoveInput | string): DamaMove {
    const legal = this.moves();

    if (typeof input === 'string') {
      const normalized = input.trim().toLowerCase();
      const byUci = legal.find((m) => m.uci === normalized);
      if (byUci) return byUci;
      // Support 4-char compact quiet/jump uci like "d3d4"
      if (/^[a-h][1-8][a-h][1-8]$/.test(normalized)) {
        const from = normalized.slice(0, 2) as DamaSquare;
        const to = normalized.slice(2, 4) as DamaSquare;
        const matches = legal.filter((m) => m.from === from && m.to === to);
        if (matches.length === 1) return matches[0];
        if (matches.length > 1) {
          throw new Error(`Belirsiz hamle yolu: ${input}`);
        }
      }
      throw new Error(`Geçersiz hamle: ${input}`);
    }

    if (input.uci) {
      const normalized = input.uci.trim().toLowerCase();
      const match = legal.find((m) => m.uci === normalized);
      if (match) return match;
    }

    if (input.path && input.path.length >= 2) {
      const pathKey = input.path.join('-');
      const match = legal.find((m) => m.uci === pathKey);
      if (match) return match;
    }

    if (input.from && input.to) {
      const matches = legal.filter((m) => m.from === input.from && m.to === input.to);
      if (matches.length === 1) return matches[0];
      if (matches.length > 1) {
        // Prefer deterministic first match if multiple equal-destination capture chains exist
        return matches[0];
      }
    }

    throw new Error('Geçersiz Dama hamlesi');
  }

  move(input: DamaMoveInput | string): DamaMove {
    const resolved = this.resolveMove(input);
    const prevFen = this.fen();
    const prevKey = this.positionKey();

    const [startR, startC] = squareToCoords(resolved.from);
    const [endR, endC] = squareToCoords(resolved.to);
    const movingPiece = this._board[startR][startC];
    if (!movingPiece) {
      throw new Error(`Başlangıç karesinde taş yok: ${resolved.from}`);
    }

    // Remove moving piece and all captured pieces
    this._board[startR][startC] = null;
    for (const capSq of resolved.capturedSquares) {
      const [cr, cc] = squareToCoords(capSq);
      this._board[cr][cc] = null;
    }

    // Place moving piece at destination (with promotion if reached back rank)
    this._board[endR][endC] = {
      color: movingPiece.color,
      type: resolved.promoted ? 'k' : movingPiece.type,
    };

    if (resolved.isCapture || movingPiece.type === 'p') {
      this._halfmoveClock = 0;
    } else {
      this._halfmoveClock += 1;
    }

    if (this._turn === 'b') {
      this._fullmoveNumber += 1;
    }

    this._turn = this._turn === 'w' ? 'b' : 'w';

    this.incrementPositionCount(this.positionKey());
    this._undoStack.push({ fen: prevFen, move: resolved, posKey: prevKey });

    return resolved;
  }

  undo(): DamaMove | null {
    const last = this._undoStack.pop();
    if (!last) return null;
    this.decrementPositionCount(this.positionKey());
    const parsed = this.parseFenParts(last.fen);
    this._board = parsed.board;
    this._turn = parsed.turn;
    this._captureRule = parsed.captureRule;
    this._halfmoveClock = parsed.halfmoveClock;
    this._fullmoveNumber = parsed.fullmoveNumber;
    return last.move;
  }

  isThreefoldRepetition(): boolean {
    const key = this.positionKey();
    return (this._positionCounts.get(key) ?? 0) >= 3;
  }

  isFortyMoveDraw(): boolean {
    // 40 full moves (80 plies) of Dama-only non-capture shuffling
    return this._halfmoveClock >= 80;
  }

  isInsufficientMaterial(): boolean {
    const c = this.counts();
    if (c.whiteTotal === 0 || c.blackTotal === 0) return false;
    // Only automatic draw on 1 Man vs 1 Man or 1 Dama vs 1 Dama when no immediate capture exists
    if (c.whiteTotal === 1 && c.blackTotal === 1 && c.whiteDamas === c.blackDamas) {
      return !this.hasMandatoryCapture();
    }
    return false;
  }

  getGameOutcome(): {
    over: boolean;
    winner: DamaColor | 'draw' | null;
    reason: string | null;
  } {
    const c = this.counts();
    if (c.whiteTotal === 0) {
      return { over: true, winner: 'b', reason: 'Rakip Taşı Kalmadı' };
    }
    if (c.blackTotal === 0) {
      return { over: true, winner: 'w', reason: 'Rakip Taşı Kalmadı' };
    }

    const legal = this.moves();
    if (legal.length === 0) {
      return {
        over: true,
        winner: this._turn === 'w' ? 'b' : 'w',
        reason: 'Hamle Kalmadı',
      };
    }

    if (this.isThreefoldRepetition()) {
      return { over: true, winner: 'draw', reason: 'Üçlü Konum Tekrarı' };
    }
    if (this.isInsufficientMaterial()) {
      return { over: true, winner: 'draw', reason: 'Yetersiz Taş' };
    }
    if (this.isFortyMoveDraw()) {
      return { over: true, winner: 'draw', reason: '40 Hamle Kuralı' };
    }

    return { over: false, winner: null, reason: null };
  }

  isGameOver(): boolean {
    return this.getGameOutcome().over;
  }
}

/**
 * Computes the intermediate visual board state for a partial capture path so the UI
 * can show the jumping piece at its intermediate square and gray out already-captured pieces.
 */
export function buildPartialJumpPreview(
  fen: string,
  pendingPath: DamaSquare[],
  matchingMoves: DamaMove[],
): {
  board: (DamaPiece | null)[][];
  capturedSoFar: Set<DamaSquare>;
  nextStepTargets: DamaSquare[];
  stepIndex: number;
} {
  const game = new DamaGame(fen);
  const board = game.board();
  const capturedSoFar = new Set<DamaSquare>();
  const stepIndex = pendingPath.length - 1;

  if (pendingPath.length >= 1 && matchingMoves.length > 0) {
    const ref = matchingMoves[0];
    for (let i = 0; i < stepIndex && i < ref.capturedSquares.length; i++) {
      capturedSoFar.add(ref.capturedSquares[i]);
    }
    const [startR, startC] = squareToCoords(pendingPath[0]);
    const [curR, curC] = squareToCoords(pendingPath[pendingPath.length - 1]);
    const moving = board[startR][startC];
    if (moving && (startR !== curR || startC !== curC)) {
      board[startR][startC] = null;
      board[curR][curC] = moving;
    }
  }

  const nextSet = new Set<DamaSquare>();
  for (const m of matchingMoves) {
    if (m.path.length > pendingPath.length) {
      nextSet.add(m.path[pendingPath.length]);
    }
  }

  return {
    board,
    capturedSoFar,
    nextStepTargets: Array.from(nextSet),
    stepIndex,
  };
}
