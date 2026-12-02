import test from 'node:test';
import assert from 'node:assert/strict';
import { splitSolutionStep, tokenizePhysicsMath } from './physicsMathFormat';

test('tokenizePhysicsMath converts underscore subscripts cleanly', () => {
  assert.deepEqual(tokenizePhysicsMath('Q_erish + Q_bug‘ = 3014 kJ'), [
    { type: 'text', value: 'Q' },
    { type: 'sub', value: 'erish' },
    { type: 'text', value: ' + Q' },
    { type: 'sub', value: 'bug‘' },
    { type: 'text', value: ' = 3014 kJ' },
  ]);

  assert.deepEqual(tokenizePhysicsMath('t_0 = 0 °C'), [
    { type: 'text', value: 't' },
    { type: 'sub', value: '0' },
    { type: 'text', value: ' = 0 °C' },
  ]);
});

test('splitSolutionStep separates intermediate expression and final result', () => {
  assert.deepEqual(splitSolutionStep('Q_erish = 1 · 3,34 · 10⁵ = 334 kJ'), {
    expression: 'Q_erish = 1 · 3,34 · 10⁵',
    result: '334 kJ',
  });

  assert.deepEqual(splitSolutionStep('Matnli izoh'), {
    expression: 'Matnli izoh',
  });
});
