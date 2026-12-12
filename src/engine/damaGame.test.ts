import test from 'node:test';
import assert from 'node:assert/strict';
import { DamaGame, INITIAL_DAMA_FEN } from './damaGame';
import { computeDamaPrediction } from './damaBot';

test('initial Türk Daması setup has 16 pieces per side on ranks 2-3 and 6-7', () => {
  const game = new DamaGame(INITIAL_DAMA_FEN);
  const counts = game.counts();
  assert.equal(counts.whiteTotal, 16);
  assert.equal(counts.blackTotal, 16);
  assert.equal(counts.whiteDamas, 0);
  assert.equal(counts.blackDamas, 0);

  // Ranks 1, 4, 5, 8 are completely empty
  for (const file of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
    assert.equal(game.get(`${file}1`), null);
    assert.equal(game.get(`${file}4`), null);
    assert.equal(game.get(`${file}5`), null);
    assert.equal(game.get(`${file}8`), null);
    assert.deepEqual(game.get(`${file}2`), { color: 'w', type: 'p' });
    assert.deepEqual(game.get(`${file}3`), { color: 'w', type: 'p' });
    assert.deepEqual(game.get(`${file}6`), { color: 'b', type: 'p' });
    assert.deepEqual(game.get(`${file}7`), { color: 'b', type: 'p' });
  }

  // Opening white has 8 single-step forward moves (c3-c4 ... h3-h4, a3-a4, b3-b4)
  const openingMoves = game.moves();
  assert.equal(openingMoves.length, 8);
  assert.equal(openingMoves.every((m) => !m.isCapture), true);
});

test('normal piece moves orthogonally forward/sideways only and never backward', () => {
  // Single white man on d4
  const game = new DamaGame('8/8/8/8/3P4/8/8/8 w max 0 1');
  const moves = game.moves({ square: 'd4' }).map((m) => m.to).sort();
  assert.deepEqual(moves, ['c4', 'd5', 'e4']);
  assert.equal(moves.includes('d3'), false);
});

test('mandatory capture enforces capturing over quiet moves and removes jumped pieces', () => {
  // White man on d4, Black man on d5 (d6 is empty), plus another uninvolved White man on a2
  const game = new DamaGame('8/8/8/3p4/3P4/8/P7/8 w max 0 1');
  assert.equal(game.hasMandatoryCapture(), true);
  const moves = game.moves();
  assert.equal(moves.length, 1);
  assert.equal(moves[0].from, 'd4');
  assert.equal(moves[0].to, 'd6');
  assert.deepEqual(moves[0].capturedSquares, ['d5']);

  const played = game.move({ from: 'd4', to: 'd6' });
  assert.equal(played.isCapture, true);
  assert.equal(game.get('d5'), null);
  assert.deepEqual(game.get('d6'), { color: 'w', type: 'p' });
});

test('max capture rule filters to longest capture chain while any rule allows shorter chains', () => {
  // White man on d2 can capture:
  // Option A (left): b2 via c2 (1 piece)
  // Option B (forward): d4 -> f4 -> f6 capturing d3, e4, f5 (3 pieces)
  const fenMax = '8/8/5p2/8/3Pp3/2pP4/8/8 w max 0 1'.replace('3Pp3', '4p3');
  // Put pieces precisely:
  // Row 0 (rank 8): empty
  // Row 1 (rank 7): empty
  // Row 2 (rank 6): empty
  // Row 3 (rank 5): f5 = b ('5p2')
  // Row 4 (rank 4): e4 = b ('4p3')
  // Row 5 (rank 3): d3 = b ('3p4')
  // Row 6 (rank 2): c2 = b, d2 = w ('2pP4')
  // Row 7 (rank 1): empty
  const pos = '8/8/8/5p2/4p3/3p4/2pP4/8';
  void fenMax;

  const gameMax = new DamaGame(`${pos} w max 0 1`);
  const maxMoves = gameMax.moves();
  assert.equal(maxMoves.length, 1);
  assert.deepEqual(maxMoves[0].path, ['d2', 'd4', 'f4', 'f6']);
  assert.equal(maxMoves[0].capturedSquares.length, 3);

  const gameAny = new DamaGame(`${pos} w any 0 1`);
  const anyMoves = gameAny.moves();
  assert.equal(anyMoves.length, 2);
  const counts = anyMoves.map((m) => m.capturedSquares.length).sort((a, b) => a - b);
  assert.deepEqual(counts, [1, 3]);
});

test('immediate removal allows landing on vacated square and prohibits 180-degree reversal', () => {
  // White Dama on d2 captures d3 -> lands d4 -> turns right to f4 -> cannot go back left immediately
  const game = new DamaGame('8/8/8/8/4p3/3p4/3K4/8 w max 0 1');
  const moves = game.moves();
  // Dama slides through d3 to d4..d8, or captures d3->d4 then captures e4->f4..h4
  const maxLen = Math.max(...moves.map((m) => m.capturedSquares.length));
  assert.equal(maxLen, 2);
  const twoCaps = moves.filter((m) => m.capturedSquares.length === 2);
  assert.equal(twoCaps.length >= 1, true);
  assert.equal(twoCaps.every((m) => m.path[0] === 'd2' && m.path[1] === 'd4'), true);

  // Verify 180-degree reversal is forbidden for Dama after capturing e4 to f4:
  // If another black piece sits at c4, Dama at f4 CANNOT jump back over e4/c4 along the same reversed line
  const reverseCheck = new DamaGame('8/8/8/8/2p1p3/3p4/3K4/8 w max 0 1');
  const revMoves = reverseCheck.moves();
  // Can go d2->d4->f4 (2 captures), cannot reverse f4->d4->b4 after d4->f4
  assert.equal(revMoves.every((m) => m.capturedSquares.length <= 2), true);
});

test('promotion to Dama occurs only when move finishes on the back rank', () => {
  // White man on d6 captures d7 -> lands on d8 (promotes)
  const promoGame = new DamaGame('8/3p4/3P4/8/8/8/8/8 w max 0 1');
  const move = promoGame.move({ from: 'd6', to: 'd8' });
  assert.equal(move.promoted, true);
  assert.deepEqual(promoGame.get('d8'), { color: 'w', type: 'k' });
});

test('game outcome detects no pieces left, stalemate, insufficient material, and 40-move draw', () => {
  const winGame = new DamaGame('8/8/8/8/8/8/8/3K4 b max 0 10');
  assert.deepEqual(winGame.getGameOutcome(), {
    over: true,
    winner: 'w',
    reason: 'Rakip Taşı Kalmadı',
  });

  // White man on a1 blocked by black pieces on a2, a3, b1, c1 -> no legal moves (Hamle Kalmadı)
  const stalemateGame = new DamaGame('8/8/8/8/8/p7/p7/Ppp5 w max 0 10');
  assert.deepEqual(stalemateGame.getGameOutcome(), {
    over: true,
    winner: 'b',
    reason: 'Hamle Kalmadı',
  });

  const insuffDraw = new DamaGame('3k4/8/8/8/8/8/8/3K4 w max 0 10');
  assert.deepEqual(insuffDraw.getGameOutcome(), {
    over: true,
    winner: 'draw',
    reason: 'Yetersiz Taş',
  });

  const fortyDraw = new DamaGame('3k4/8/8/8/8/8/K7/3K4 w max 80 50');
  assert.deepEqual(fortyDraw.getGameOutcome(), {
    over: true,
    winner: 'draw',
    reason: '40 Hamle Kuralı',
  });
});

test('damaBot predicts a legal move across all difficulty levels', () => {
  const game = new DamaGame(INITIAL_DAMA_FEN);
  const legalUcis = new Set(game.moves().map((m) => m.uci));
  for (const elo of [1000, 1400, 1800, 2100]) {
    const pred = computeDamaPrediction({ fen: game.fen(), elo });
    assert.ok(pred, `Prediction missing for elo ${elo}`);
    assert.equal(legalUcis.has(pred.uci), true);
  }
});
