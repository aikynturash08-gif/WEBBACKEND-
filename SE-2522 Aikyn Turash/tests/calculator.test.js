const test = require('node:test');
const assert = require('node:assert/strict');
const { calculate, roundResult } = require('../lib/calculator');

const run = (gross) => roundResult(calculate({ gross }));

test('typical salary 200000', () => {
  const r = run(200000);
  assert.equal(r.pension, 20000);
  assert.equal(r.medical, 4000);
  assert.equal(r.taxableIncome, 132000);
  assert.equal(r.incomeTax, 13200);
  assert.equal(r.netSalary, 162800);
  assert.equal(r.category, 'taxable');
});

test('typical salary 500000', () => {
  const r = run(500000);
  assert.equal(r.incomeTax, 39600);
  assert.equal(r.netSalary, 400400);
});

test('boundary: 50000 gives taxable income exactly 0', () => {
  const r = run(50000);
  assert.equal(r.taxableIncome, 0);
  assert.equal(r.category, 'tax-free');
  assert.equal(r.netSalary, 44000);
});

test('boundary: just above 50000 is taxable', () => {
  assert.equal(run(50100).taxableIncome, 88);
  assert.equal(run(50100).category, 'taxable');
});

test('category tax-free: taxable income is never negative', () => {
  const r = run(30000);
  assert.equal(r.taxableIncome, 0);
  assert.equal(r.incomeTax, 0);
  assert.equal(r.netSalary, 26400);
  assert.equal(r.category, 'tax-free');
});

test('boundary: minimum allowed salary', () => {
  assert.equal(run(1).netSalary, 0.88);
});

test('rounding happens only in roundResult', () => {
  const raw = calculate({ gross: 100000.55 });
  assert.notEqual(raw.pension, roundResult(raw).pension);
});
