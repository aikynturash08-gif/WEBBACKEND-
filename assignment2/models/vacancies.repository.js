const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'vacancies.json');

async function readAll() {
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

async function writeAll(items) {
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

async function findById(id) {
  const items = await readAll();
  return items.find((item) => item.id === id) || null;
}

async function findDuplicate(title, company, city) {
  const items = await readAll();
  const t = String(title).trim().toLowerCase();
  const c = String(company).trim().toLowerCase();
  const ci = String(city).trim().toLowerCase();
  return items.find(
    (item) =>
      String(item.title).trim().toLowerCase() === t &&
      String(item.company).trim().toLowerCase() === c &&
      String(item.city).trim().toLowerCase() === ci
  ) || null;
}

async function create(item) {
  const items = await readAll();
  items.push(item);
  await writeAll(items);
  return item;
}

async function update(id, updates) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...updates };
  await writeAll(items);
  return items[index];
}

async function remove(id) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return false;
  items.splice(index, 1);
  await writeAll(items);
  return true;
}

module.exports = {
  readAll,
  findById,
  findDuplicate,
  create,
  update,
  remove
};
