const fs = require('node:fs/promises');
const path = require('node:path');

const FILE = path.join(__dirname, '..', 'data', 'history.json');

let queue = Promise.resolve();

function enqueue(task) {
  const job = queue.then(task);
  queue = job.catch(() => {});
  return job;
}

async function readHistory() {
  let text;
  try {
    text = await fs.readFile(FILE, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
  const data = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error('history.json is not an array');
  return data;
}

async function writeHistory(items) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(items, null, 2));
}

function addRecord(record) {
  return enqueue(async () => {
    const items = await readHistory();
    items.push(record);
    await writeHistory(items);
  });
}

function clearHistory() {
  return enqueue(() => writeHistory([]));
}

function getHistory(limit) {
  return enqueue(async () => (await readHistory()).reverse().slice(0, limit));
}

module.exports = { addRecord, clearHistory, getHistory };
