const MAX_BODY = 10 * 1024; // 10 KB

function send(res, status, type, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': type, ...headers });
  res.end(body);
}

const sendHtml = (res, status, html, headers) =>
  send(res, status, 'text/html; charset=utf-8', html, headers);

const sendJson = (res, status, data, headers) =>
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(data), headers);

function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    function onData(chunk) {
      size += chunk.length;
      if (size > limit) {
        req.off('data', onData);
        req.pause(); // stop reading
        const err = new Error('Body is too large');
        err.status = 413;
        reject(err);
        return;
      }
      chunks.push(chunk);
    }

    req.on('data', onData);
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const parseQuery = (req) => new URL(req.url, 'http://localhost').searchParams;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

module.exports = { send, sendHtml, sendJson, readBody, parseQuery, escapeHtml };
