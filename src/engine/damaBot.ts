import {
  DamaColor,
  DamaGame,
  DamaMove,
  DamaSquare,
} from './damaGame';

export interface MoveWdl {
  win: number;
  draw: number;
  loss: number;
}

export interface EnrichedCandidate {
  uci: string;
  san: string;
  from: DamaSquare;
  to: DamaSquare;
  path: DamaSquare[];
  probability: number;
  scoreCp: number;
}

export interface DamaPredictionResult {
  from: DamaSquare;
  to: DamaSquare;
  path: DamaSquare[];
  uci: string;
  wdl: MoveWdl | null;
  winProbability: number | null;
  candidates: EnrichedCandidate[];
}

const PIECE_VALUES = {
  p: 100,
  k: 430,
};

// Slight center-column preference (files c..f > b,g > a,h)
const FILE_BONUS = [-6, 0, 5, 8, 8, 5, 0, -6];

function evaluateBoard(game: DamaGame): number {
  const outcome = game.getGameOutcome();
  const turn = game.turn();
  if (outcome.over) {
    if (outcome.winner === 'draw') return 0;
    return outcome.winner === turn ? 20000 : -20000;
  }

  const board = game.board();
  let whiteScore = 0;
  let blackScore = 0;
  let wCount = 0;
  let bCount = 0;
  let wDamas = 0;
  let bDamas = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      let val = PIECE_VALUES[piece.type] + FILE_BONUS[c];

      if (piece.type === 'p') {
        if (piece.color === 'w') {
          wCount++;
          // White advances from row 6 -> row 0
          const progress = 6 - r;
          val += progress * 6;
          if (r === 1) val += 34; // 1 step away from Dama!
          else if (r === 2) val += 14;
          // Guarded from behind or flanked horizontally
          if (r < 7 && board[r + 1][c]?.color === 'w') val += 8;
        } else {
          bCount++;
          // Black advances from row 1 -> row 7
          const progress = r - 1;
          val += progress * 6;
          if (r === 6) val += 34;
          else if (r === 5) val += 14;
          if (r > 0 && board[r - 1][c]?.color === 'b') val += 8;
        }
      } else {
        // Dama activity & centralization
        const centerDist = Math.abs(r - 3.5) + Math.abs(c - 3.5);
        val += Math.round((7 - centerDist) * 3);
        if (piece.color === 'w') {
          wCount++;
          wDamas++;
        } else {
          bCount++;
          bDamas++;
        }
      }

      if (piece.color === 'w') whiteScore += val;
      else blackScore += val;
    }
  }

  // Tempo / endgame advantage when having Dama dominance
  if (wDamas > 0 && bDamas === 0) whiteScore += 45;
  if (bDamas > 0 && wDamas === 0) blackScore += 45;

  // Slightly reward material edge proportionally in simplified positions
  if (wCount + bCount <= 10) {
    whiteScore += (wCount - bCount) * 14;
  }

  const diff = whiteScore - blackScore;
  return turn === 'w' ? diff : -diff;
}

function orderMoves(moves: DamaMove[]): DamaMove[] {
  return [...moves].sort((a, b) => {
    const scoreA =
      a.capturedSquares.length * 140 +
      (a.promoted ? 95 : 0) +
      (a.piece === 'k' ? 12 : 0);
    const scoreB =
      b.capturedSquares.length * 140 +
      (b.promoted ? 95 : 0) +
      (b.piece === 'k' ? 12 : 0);
    return scoreB - scoreA;
  });
}

function scoreToWdl(scoreCp: number): MoveWdl {
  const clamped = Math.max(-1500, Math.min(1500, scoreCp));
  const winProb = 1 / (1 + Math.exp(-clamped / 220));
  // Draw band shrinks when advantage is decisive
  const closeness = 1 - Math.abs(winProb - 0.5) * 2;
  const draw = Number((0.18 * closeness).toFixed(4));
  const remaining = 1 - draw;
  const win = Number((winProb * remaining).toFixed(4));
  const loss = Number(Math.max(0, 1 - win - draw).toFixed(4));
  return { win, draw, loss };
}

interface SearchContext {
  deadline: number;
  aborted: boolean;
  nodes: number;
}

function negamax(
  game: DamaGame,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  ctx: SearchContext,
): number {
  ctx.nodes++;
  if ((ctx.nodes & 255) === 0 && performance.now() > ctx.deadline) {
    ctx.aborted = true;
    return 0;
  }

  const outcome = game.getGameOutcome();
  if (outcome.over) {
    if (outcome.winner === 'draw') return 0;
    const winSign = outcome.winner === game.turn() ? 1 : -1;
    return winSign * (20000 - ply * 15);
  }

  const moves = game.moves();
  const isCaptureTurn = moves.length > 0 && moves[0].isCapture;

  if (depth <= 0 && !isCaptureTurn) {
    return evaluateBoard(game);
  }
  // Cap capture quiescence extension at ply 10 so search stays bounded
  if (depth <= 0 && ply >= 10) {
    return evaluateBoard(game);
  }

  const ordered = orderMoves(moves);
  let best = -Infinity;

  for (const m of ordered) {
    game.move(m);
    const nextDepth = isCaptureTurn ? Math.max(0, depth) : depth - 1;
    const score = -negamax(game, nextDepth, -beta, -alpha, ply + 1, ctx);
    game.undo();

    if (ctx.aborted) return 0;

    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }

  return best;
}

function depthAndNoiseForElo(elo: number): { maxDepth: number; budgetMs: number; noiseCp: number } {
  if (elo <= 1150) {
    return { maxDepth: 2, budgetMs: 65, noiseCp: 75 };
  }
  if (elo <= 1550) {
    return { maxDepth: 3, budgetMs: 120, noiseCp: 28 };
  }
  if (elo <= 1900) {
    return { maxDepth: 4, budgetMs: 210, noiseCp: 8 };
  }
  return { maxDepth: 5, budgetMs: 320, noiseCp: 0 };
}

function softmaxSampleIndex(scores: number[], temperature: number): number {
  if (scores.length <= 1 || temperature <= 0.01) return 0;
  const scale = Math.max(25, temperature * 110);
  const maxS = Math.max(...scores);
  const weights = scores.map((s) => Math.exp(Math.max(-20, (s - maxS) / scale)));
  const total = weights.reduce((acc, w) => acc + w, 0);
  if (total <= 0) return 0;
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return 0;
}

export function computeDamaPrediction(params: {
  fen: string;
  elo: number;
  temperature?: number;
  topK?: number;
}): DamaPredictionResult | null {
  const { fen, elo, temperature = 0, topK = 5 } = params;
  const game = new DamaGame(fen);
  const legal = game.moves();
  if (legal.length === 0) return null;

  const { maxDepth, budgetMs, noiseCp } = depthAndNoiseForElo(elo);
  const ordered = orderMoves(legal);

  if (ordered.length === 1) {
    const only = ordered[0];
    game.move(only);
    const evalAfter = -evaluateBoard(game);
    game.undo();
    const wdl = scoreToWdl(evalAfter);
    return {
      from: only.from,
      to: only.to,
      path: only.path,
      uci: only.uci,
      wdl,
      winProbability: wdl.win + wdl.draw * 0.5,
      candidates: [
        {
          uci: only.uci,
          san: only.notation,
          from: only.from,
          to: only.to,
          path: only.path,
          probability: 1,
          scoreCp: evalAfter,
        },
      ],
    };
  }

  const deadline = performance.now() + budgetMs;
  let completedScored: Array<{ move: DamaMove; scoreCp: number }> = ordered.map((m) => ({
    move: m,
    scoreCp: 0,
  }));

  // Iterative deepening so we always have a valid complete depth result
  for (let depth = 1; depth <= maxDepth; depth++) {
    const ctx: SearchContext = { deadline, aborted: false, nodes: 0 };
    const currentScored: Array<{ move: DamaMove; scoreCp: number }> = [];
    let alpha = -Infinity;
    const beta = Infinity;

    for (const item of completedScored) {
      game.move(item.move);
      const s = -negamax(game, depth - 1, -beta, -alpha, 1, ctx);
      game.undo();
      if (ctx.aborted) break;
      currentScored.push({ move: item.move, scoreCp: s });
      if (s > alpha) alpha = s;
    }

    if (ctx.aborted || currentScored.length < completedScored.length) {
      break;
    }

    currentScored.sort((a, b) => b.scoreCp - a.scoreCp);
    completedScored = currentScored;

    // Early stop on forced win found
    if (completedScored[0].scoreCp > 18000) break;
  }

  // Apply ELO noise only for move selection (keep clean scores for candidate display if Usta/Hint)
  const noisyScores = completedScored.map((item) =>
    noiseCp > 0 ? item.scoreCp + (Math.random() * 2 - 1) * noiseCp : item.scoreCp,
  );
  const pickedIdx =
    noiseCp > 0 && temperature <= 0.05
      ? noisyScores.reduce((bestIdx, val, idx) => (val > noisyScores[bestIdx] ? idx : bestIdx), 0)
      : softmaxSampleIndex(noisyScores, temperature);

  const chosen = completedScored[pickedIdx] ?? completedScored[0];
  const topBest = completedScored[0];

  // Softmax probabilities for topK candidates display
  const sliced = completedScored.slice(0, topK);
  const bestCp = topBest.scoreCp;
  const rawWeights = sliced.map((item) => Math.exp(Math.max(-15, (item.scoreCp - bestCp) / 90)));
  const sumW = rawWeights.reduce((a, b) => a + b, 0) || 1;

  const candidates: EnrichedCandidate[] = sliced.map((item, idx) => ({
    uci: item.move.uci,
    san: item.move.notation,
    from: item.move.from,
    to: item.move.to,
    path: item.move.path,
    probability: rawWeights[idx] / sumW,
    scoreCp: item.scoreCp,
  }));

  const wdl = scoreToWdl(topBest.scoreCp);

  return {
    from: chosen.move.from,
    to: chosen.move.to,
    path: chosen.move.path,
    uci: chosen.move.uci,
    wdl,
    winProbability: wdl.win + wdl.draw * 0.5,
    candidates,
  };
}

export async function predictDamaMove(params: {
  fen: string;
  elo: number;
  temperature?: number;
  topK?: number;
}): Promise<DamaPredictionResult | null> {
  return computeDamaPrediction(params);
}

/**
 * Helper used when building Board coords in UI if needed
 */
export function getTurnFromFen(fen: string): DamaColor {
  const parts = fen.trim().split(/\s+/);
  return parts[1] === 'b' ? 'b' : 'w';
}
