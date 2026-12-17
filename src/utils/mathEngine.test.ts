import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from './mathEngine';

test('eliminates floating point artifacts cleanly', () => {
  const res = evaluateExpression('0.1 + 0.2', { angleMode: 'DEG', ans: 0 });
  assert.equal(res.ok, true);
  assert.equal(res.formatted, '0.3');

  const res2 = evaluateExpression('0.3 - 0.1', { angleMode: 'DEG', ans: 0 });
  assert.equal(res2.ok, true);
  assert.equal(res2.formatted, '0.2');
});

test('supports DEG, RAD, GRAD angle modes accurately', () => {
  const degSin = evaluateExpression('sin(90)', { angleMode: 'DEG', ans: 0 });
  assert.equal(degSin.ok, true);
  assert.equal(degSin.formatted, '1');

  const degCos = evaluateExpression('cos(90)', { angleMode: 'DEG', ans: 0 });
  assert.equal(degCos.ok, true);
  assert.equal(degCos.formatted, '0');

  const radSin = evaluateExpression('sin(pi / 2)', { angleMode: 'RAD', ans: 0 });
  assert.equal(radSin.ok, true);
  assert.equal(radSin.formatted, '1');

  const gradSin = evaluateExpression('sin(100)', { angleMode: 'GRAD', ans: 0 });
  assert.equal(gradSin.ok, true);
  assert.equal(gradSin.formatted, '1');

  const asinDeg = evaluateExpression('asin(0.5)', { angleMode: 'DEG', ans: 0 });
  assert.equal(asinDeg.ok, true);
  assert.equal(asinDeg.formatted, '30');
});

test('supports scientific functions, combinatorics, roots, constants, and ANS', () => {
  assert.equal(evaluateExpression('5!', { angleMode: 'DEG', ans: 0 }).formatted, '120');
  assert.equal(evaluateExpression('nCr(5, 2)', { angleMode: 'DEG', ans: 0 }).formatted, '10');
  assert.equal(evaluateExpression('nPr(5, 2)', { angleMode: 'DEG', ans: 0 }).formatted, '20');
  assert.equal(evaluateExpression('log(1000)', { angleMode: 'DEG', ans: 0 }).formatted, '3');
  assert.equal(evaluateExpression('ln(e^2)', { angleMode: 'DEG', ans: 0 }).formatted, '2');
  assert.equal(evaluateExpression('cbrt(27)', { angleMode: 'DEG', ans: 0 }).formatted, '3');
  assert.equal(evaluateExpression('nthRoot(16, 4)', { angleMode: 'DEG', ans: 0 }).formatted, '2');
  assert.equal(evaluateExpression('abs(-42.5)', { angleMode: 'DEG', ans: 0 }).formatted, '42.5');
  assert.equal(evaluateExpression('17 mod 5', { angleMode: 'DEG', ans: 0 }).formatted, '2');
  assert.equal(evaluateExpression('ANS * 2', { angleMode: 'DEG', ans: 15 }).formatted, '30');
  assert.equal(evaluateExpression('sinh(0)', { angleMode: 'DEG', ans: 0 }).formatted, '0');
  assert.equal(evaluateExpression('cosh(0)', { angleMode: 'DEG', ans: 0 }).formatted, '1');
  const phiRes = evaluateExpression('φ', { angleMode: 'DEG', ans: 0 });
  assert.equal(phiRes.ok, true);
  assert.ok(Math.abs((phiRes.value ?? 0) - 1.61803398875) < 1e-9);
});

test('returns structured inline errors for division by zero, domain errors, and syntax errors', () => {
  const divZero = evaluateExpression('10 / 0', { angleMode: 'DEG', ans: 0 });
  assert.equal(divZero.ok, false);
  assert.equal(divZero.errorCode, 'DIVISION_BY_ZERO');

  const tan90 = evaluateExpression('tan(90)', { angleMode: 'DEG', ans: 0 });
  assert.equal(tan90.ok, false);
  assert.equal(tan90.errorCode, 'DOMAIN_ERROR');

  const sqrtNeg = evaluateExpression('sqrt(-4)', { angleMode: 'DEG', ans: 0 });
  assert.equal(sqrtNeg.ok, false);
  assert.equal(sqrtNeg.errorCode, 'DOMAIN_ERROR');

  const syntaxErr = evaluateExpression('5 + * 2', { angleMode: 'DEG', ans: 0 });
  assert.equal(syntaxErr.ok, false);
  assert.equal(syntaxErr.errorCode, 'SYNTAX_ERROR');
});

test('live preview mode gracefully suppresses error for incomplete typing', () => {
  const typing = evaluateExpression('sin(', { angleMode: 'DEG', ans: 0, isPreview: true });
  assert.equal(typing.ok, true);
  assert.equal(typing.errorCode, 'INCOMPLETE');
});
