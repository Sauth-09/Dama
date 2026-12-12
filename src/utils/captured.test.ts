import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCapturedSummary } from './captured';
import { INITIAL_DAMA_FEN } from '../engine/damaGame';

test('starting Dama position has zero captured pieces and zero advantage', () => {
  const res = computeCapturedSummary(INITIAL_DAMA_FEN);
  assert.deepEqual(res.capturedByWhite, []);
  assert.deepEqual(res.capturedByBlack, []);
  assert.equal(res.whiteAdvantage, 0);
  assert.equal(res.whiteMen, 16);
  assert.equal(res.blackMen, 16);
  assert.equal(res.whiteDamas, 0);
  assert.equal(res.blackDamas, 0);
});

test('counts captured pieces and Dama material advantage accurately', () => {
  // White has 14 normal pieces + 1 Dama (15 total -> Black captured 1)
  // Black has 12 normal pieces + 0 Dama (12 total -> White captured 4)
  // Material: White = 14 + 1*4 = 18; Black = 12 => advantage = +6
  const fen = '8/pppppppp/4pppp/8/8/PPPPPPPP/1PPPPPPK/8 w max 0 12';
  const res = computeCapturedSummary(fen);
  assert.deepEqual(res.capturedByWhite, [{ type: 'p', count: 4 }]);
  assert.deepEqual(res.capturedByBlack, [{ type: 'p', count: 1 }]);
  assert.equal(res.whiteMen, 14);
  assert.equal(res.whiteDamas, 1);
  assert.equal(res.blackMen, 12);
  assert.equal(res.blackDamas, 0);
  assert.equal(res.whiteAdvantage, 6);
});
