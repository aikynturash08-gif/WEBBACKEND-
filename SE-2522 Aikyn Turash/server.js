const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const { calculate, roundResult } = require('./lib/calculator');
const { validate } = require('./lib/validate');
const storage = require('./lib/storage');
const views = require('./lib/views');
const { send, sendHtml, sendJson, readBody, parseQuery } = require('./lib/http-utils');

const PORT = process.env.PORT || 3000;

async function calculateAndSave(input) {
  const record = {
    id: crypto.randomUUID(),
    input,
    result: roundResult(calculate(input)),
    createdAt: new Date().toISOString(),
  };
  await storage.addRecord(record);
  return record;
}

async function showForm(req, res) {
  sendHtml(res, 200, await views.formPage());
}

async function showStyle(req, res) {
  const css = await fs.readFile(path.join(__dirname, 'public', 'style.css'));
  send(res, 200, 'text/css; charset=utf-8', css);
}

async function calculateForm(req, res) {
  const form = new URLSearchParams(await readBody(req));
  const { ok, values, errors } = validate(form);
  if (!ok) return sendHtml(res, 400, await views.formPage(form.get('gross') ?? '', errors));
  sendHtml(res, 200, views.resultPage(await calculateAndSave(values)));
}

async function calculateApi(req, res) {
  const { ok, values, errors } = validate(parseQuery(req));
  if (!ok) return sendJson(res, 400, { error: 'ValidationError', details: errors });
  const { input, result, createdAt } = await calculateAndSave(values);
  sendJson(res, 200, { input, result, calculatedAt: createdAt });
}

async function listHistory(req, res) {
  const raw = parseQuery(req).get('limit') ?? '20';
  const limit = Number(raw);
  if (!/^\d+$/.test(raw) || limit < 1 || limit > 100) {
    return sendJson(res, 400, {
      error: 'ValidationError',
      details: { limit: 'Limit must be an integer from 1 to 100' },
    });
  }
  sendJson(res, 200, await storage.getHistory(limit));
}

async function deleteHistory(req, res) {
  await storage.clearHistory();
  res.writeHead(204);
  res.end();
}

async function historyCsv(req, res) {
  const items = await storage.getHistory(Infinity);
  const lines = items.map((i) =>
    [i.id, i.createdAt, i.input.gross, i.result.netSalary, i.result.category].join(','));
  const csv = ['id,createdAt,gross,netSalary,category', ...lines].join('\n');
  send(res, 200, 'text/csv; charset=utf-8', csv, {
    'Content-Disposition': 'attachment; filename="history.csv"',
  });
}

async function historyHtml(req, res) {
  sendHtml(res, 200, views.historyPage(await storage.getHistory(10)));
}

async function about(req, res) {
  sendHtml(res, 200, views.aboutPage());
}

const routes = new Map([
  ['GET /', showForm],
  ['GET /style.css', showStyle],
  ['POST /calculate', calculateForm],
  ['GET /api/calculate', calculateApi],
  ['GET /api/history', listHistory],
  ['DELETE /api/history', deleteHistory],
  ['GET /api/history.csv', historyCsv],
  ['GET /history', historyHtml],
  ['GET /about', about],
]);

// 404 and 405 are handled in one place
function notMatched(res, pathname) {
  const allowed = [...routes.keys()]
    .map((key) => key.split(' '))
    .filter(([, p]) => p === pathname)
    .map(([method]) => method);
  const status = allowed.length ? 405 : 404;
  const title = status === 405 ? 'Method Not Allowed' : 'Not Found';
  const headers = allowed.length ? { Allow: allowed.join(', ') } : {};

  if (pathname.startsWith('/api/')) return sendJson(res, status, { error: title }, headers);
  sendHtml(res, status, views.messagePage(`${status} ${title}`, 'Check the address and method.'), headers);
}

const server = http.createServer(async (req, res) => {
  const start = performance.now();
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
  });

  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const handler = routes.get(`${req.method} ${pathname}`);
    if (handler) await handler(req, res);
    else notMatched(res, pathname);
  } catch (err) {
    if (err.status === 413) {
      return sendHtml(res, 413, views.messagePage('413 Payload Too Large', 'The limit is 10 KB.'),
        { Connection: 'close' });
    }
    console.error(err);
    if (res.headersSent) return res.end();
    if (req.url.startsWith('/api/')) return sendJson(res, 500, { error: 'InternalServerError' });
    sendHtml(res, 500, views.messagePage('500 Server Error', 'Something went wrong.'));
  }
});

server.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
