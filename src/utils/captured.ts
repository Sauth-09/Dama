import { DamaGame, DamaPieceType, INITIAL_DAMA_FEN } from '../engine/damaGame';

export interface CapturedGroup {
  type: DamaPieceType;
  count: number;
}

interface CapturedSummary {
  capturedByWhite: CapturedGroup[];
  capturedByBlack: CapturedGroup[];
  whiteAdvantage: number;
  whiteMen: number;
  whiteDamas: number;
  blackMen: number;
  blackDamas: number;
}

const TOTAL_PIECES_PER_SIDE = 16;
const DAMA_WEIGHT = 4;

export function computeCapturedSummary(fen: string): CapturedSummary {
  let game: DamaGame;
  try {
    game = new DamaGame(fen);
  } catch {
    game = new DamaGame(INITIAL_DAMA_FEN);
  }

  const c = game.counts();
  const capturedByWhiteCount = Math.max(0, TOTAL_PIECES_PER_SIDE - c.blackTotal);
  const capturedByBlackCount = Math.max(0, TOTAL_PIECES_PER_SIDE - c.whiteTotal);

  const whiteMat = c.whiteMen + c.whiteDamas * DAMA_WEIGHT;
  const blackMat = c.blackMen + c.blackDamas * DAMA_WEIGHT;

  return {
    capturedByWhite: capturedByWhiteCount > 0 ? [{ type: 'p', count: capturedByWhiteCount }] : [],
    capturedByBlack: capturedByBlackCount > 0 ? [{ type: 'p', count: capturedByBlackCount }] : [],
    whiteAdvantage: whiteMat - blackMat,
    whiteMen: c.whiteMen,
    whiteDamas: c.whiteDamas,
    blackMen: c.blackMen,
    blackDamas: c.blackDamas,
  };
}
