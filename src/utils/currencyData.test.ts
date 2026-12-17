import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENCIES,
  FALLBACK_RATES_USD,
  convertCurrency,
  formatCurrencyAmount,
} from './currencyData';

test('includes 150+ world currencies and all required prominent currencies', () => {
  assert.ok(CURRENCIES.length >= 155, `Expected >= 155 currencies, got ${CURRENCIES.length}`);
  const codes = new Set(CURRENCIES.map((c) => c.code));
  for (const required of ['USD', 'BDT', 'EUR', 'GBP', 'SAR', 'AED', 'INR', 'CAD', 'AUD', 'JPY', 'SGD', 'MYR']) {
    assert.ok(codes.has(required), `Missing required currency ${required}`);
  }
});

test('converts currencies cleanly via USD base', () => {
  const bdt = convertCurrency(100, 'USD', 'BDT', FALLBACK_RATES_USD);
  assert.equal(bdt, 12150);

  const same = convertCurrency(42.5, 'EUR', 'EUR', FALLBACK_RATES_USD);
  assert.equal(same, 42.5);

  const eurToGbp = convertCurrency(100, 'EUR', 'GBP', { USD: 1, EUR: 0.8, GBP: 0.6 });
  assert.equal(eurToGbp, 75);
});

test('formats currency amounts cleanly with tabular precision', () => {
  assert.equal(formatCurrencyAmount(12150, 'BDT'), '12,150.00');
  assert.equal(formatCurrencyAmount(15320, 'JPY'), '15,320');
  assert.equal(formatCurrencyAmount(0.0045, 'KWD'), '0.0045');
});
