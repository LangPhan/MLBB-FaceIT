import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWinRateNumeric,
  easeOutExpo,
  formatTickerValue,
  interpolateTickerNumber,
} from './numberFormat';

test('easeOutExpo is bounded and monotonically increasing', () => {
  assert.equal(easeOutExpo(-0.2), 0);
  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  assert.equal(easeOutExpo(1.5), 1);

  const mid = easeOutExpo(0.5);
  assert.ok(mid > 0.9 && mid < 1, `expected fast ease-out launch at t=0.5, got ${mid}`);
  assert.ok(easeOutExpo(0.25) < mid);
  assert.ok(mid < easeOutExpo(0.75));
});

test('interpolateTickerNumber handles integers, decimals, and downward transitions', () => {
  assert.equal(interpolateTickerNumber(0, 5000, 0), 0);
  assert.equal(interpolateTickerNumber(0, 5000, 1), 5000);

  const midInt = interpolateTickerNumber(0, 5000, 0.3, 0);
  assert.equal(Number.isInteger(midInt), true);
  assert.ok(midInt > 3000 && midInt < 5000);

  // Decimal win-rate count-up
  const midDec = interpolateTickerNumber(0, 68.4, 0.5, 1);
  assert.equal(Math.round(midDec * 10) / 10, midDec);
  assert.ok(midDec > 60 && midDec <= 68.4);

  // Downward transition when switching teams (e.g. 2485 -> 1620)
  const downMid = interpolateTickerNumber(2485, 1620, 0.5, 0);
  assert.ok(downMid < 2485 && downMid >= 1620);
  assert.equal(interpolateTickerNumber(2485, 1620, 1, 0), 1620);
});

test('formatTickerValue formats currency, decimals, ungrouped IDs/ELO, and zero cleanly', () => {
  assert.equal(formatTickerValue(12450, { prefix: '$' }), '$12,450');
  assert.equal(formatTickerValue(2485, { useGrouping: false }), '2485');
  assert.equal(formatTickerValue(68.4, { decimals: 1, suffix: '% WR' }), '68.4% WR');
  assert.equal(formatTickerValue(0, { decimals: 1, suffix: '%' }), '0.0%');
  assert.equal(formatTickerValue(-0, { prefix: '$' }), '$0');
  assert.equal(formatTickerValue(24, { prefix: '< ', suffix: ' Hours' }), '< 24 Hours');
});

test('calculateWinRateNumeric returns 1-decimal percentage or 0 when no matches played', () => {
  assert.equal(calculateWinRateNumeric(0, 0), 0);
  assert.equal(calculateWinRateNumeric(18, 4), 81.8);
  assert.equal(calculateWinRateNumeric(10, 10), 50);
});
