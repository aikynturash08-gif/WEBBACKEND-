const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const { calculateNetSalary } = require('../lib/calculator');
const validate = require('../middlewares/validate');
const { vacancySchema } = require('../services/vacancies.service');

test('A1 net salary calculator computes deductions and net salary', () => {
  const res = calculateNetSalary(500000, 42500);
  assert.equal(res.pension, 50000);
  assert.equal(res.medical, 10000);
  assert.equal(res.taxableBase, 397500);
  assert.equal(res.incomeTax, 39750);
  assert.equal(res.netSalary, 400250);
});

test('A1 net salary calculator floors taxable base at zero', () => {
  const res = calculateNetSalary(40000, 42500);
  assert.equal(res.taxableBase, 0);
  assert.equal(res.incomeTax, 0);
  assert.equal(res.netSalary, 35200);
});

test('GET /api/vacancies returns seed vacancies', async () => {
  const res = await request(app).get('/api/vacancies');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 8);
});

test('GET /api/vacancies rejects invalid sort field with 400', async () => {
  const res = await request(app).get('/api/vacancies?sort=invalid');
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'BadRequest');
});

test('GET /api/vacancies/:id returns 404 JSON for missing id', async () => {
  const res = await request(app).get('/api/vacancies/non-existent-id');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'NotFound');
});

test('GET /api/calculate returns net salary breakdown', async () => {
  const res = await request(app).get('/api/calculate?gross=500000&deduction=42500');
  assert.equal(res.status, 200);
  assert.equal(res.body.netSalary, 400250);
});

test('validate middleware collects missing required fields', () => {
  const mw = validate(vacancySchema);
  let capturedError = null;
  mw({ body: { title: 'A' } }, {}, (err) => {
    capturedError = err;
  });
  assert.ok(capturedError);
  assert.equal(capturedError.status, 400);
  assert.ok(capturedError.fieldErrors.title);
  assert.ok(capturedError.fieldErrors.company);
  assert.ok(capturedError.fieldErrors.city);
});
