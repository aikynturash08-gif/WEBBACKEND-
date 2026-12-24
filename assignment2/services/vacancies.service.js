const crypto = require('crypto');
const vacanciesRepository = require('../models/vacancies.repository');

const ALLOWED_EMPLOYMENT = ['full-time', 'part-time', 'internship'];
const ALLOWED_SORT_FIELDS = ['title', 'company', 'city', 'salaryFrom', 'salaryTo', 'deadline', 'createdAt'];
const ALLOWED_ORDERS = ['asc', 'desc'];

const vacancySchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  company: { type: 'string', required: true, min: 2, max: 140 },
  city: { type: 'string', required: true, min: 2, max: 100 },
  employment: { type: 'enum', required: true, values: ALLOWED_EMPLOYMENT },
  salaryFrom: { type: 'number', required: true, min: 0, max: 100000000 },
  salaryTo: { type: 'number', required: true, min: 0, max: 100000000 },
  remote: { type: 'boolean', required: false },
  deadline: { type: 'date', required: true }
};

function createError(status, name, message, fieldErrors = null) {
  const err = new Error(message);
  err.status = status;
  err.name = name;
  if (fieldErrors) err.fieldErrors = fieldErrors;
  return err;
}

function normalizeRemote(value) {
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.includes('true') || value.includes('on');
  return value === 'true' || value === 'on' || value === '1';
}

function validateBusinessRules(data, existingId = null) {
  const salaryFrom = Number(data.salaryFrom);
  const salaryTo = Number(data.salaryTo);

  if (!Number.isNaN(salaryFrom) && !Number.isNaN(salaryTo) && salaryTo < salaryFrom) {
    throw createError(400, 'BadRequest', 'salaryTo must be greater than or equal to salaryFrom.', {
      salaryTo: 'salaryTo must be >= salaryFrom.'
    });
  }

  const deadlineDate = new Date(data.deadline);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (Number.isNaN(deadlineDate.getTime()) || deadlineDate < today) {
    throw createError(400, 'BadRequest', 'deadline must be a future date.', {
      deadline: 'deadline must be today or a future date.'
    });
  }

  return existingId;
}

async function listVacancies(query = {}) {
  const q = typeof query.q === 'string' ? query.q.trim() : '';
  const employment = typeof query.employment === 'string' ? query.employment.trim() : '';
  const sort = typeof query.sort === 'string' && query.sort.trim() !== '' ? query.sort.trim() : 'createdAt';
  const order = typeof query.order === 'string' && query.order.trim() !== '' ? query.order.trim().toLowerCase() : 'desc';

  if (employment && !ALLOWED_EMPLOYMENT.includes(employment)) {
    throw createError(400, 'BadRequest', `Invalid employment filter: ${employment}`);
  }
  if (!ALLOWED_SORT_FIELDS.includes(sort)) {
    throw createError(400, 'BadRequest', `Invalid sort field: ${sort}`);
  }
  if (!ALLOWED_ORDERS.includes(order)) {
    throw createError(400, 'BadRequest', `Invalid sort order: ${order}`);
  }

  let items = await vacanciesRepository.readAll();

  if (q) {
    const needle = q.toLowerCase();
    items = items.filter(
      (v) =>
        String(v.title).toLowerCase().includes(needle) ||
        String(v.company).toLowerCase().includes(needle) ||
        String(v.city).toLowerCase().includes(needle)
    );
  }

  if (employment) {
    items = items.filter((v) => v.employment === employment);
  }

  const direction = order === 'asc' ? 1 : -1;
  items.sort((a, b) => {
    const valA = a[sort];
    const valB = b[sort];
    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * direction;
    }
    return String(valA).localeCompare(String(valB)) * direction;
  });

  const pageRaw = query.page !== undefined && query.page !== '' ? Number(query.page) : 1;
  const limitRaw = query.limit !== undefined && query.limit !== '' ? Number(query.limit) : 10;

  if (!Number.isInteger(pageRaw) || pageRaw < 1) {
    throw createError(400, 'BadRequest', 'Page must be a positive integer.');
  }
  if (!Number.isInteger(limitRaw) || limitRaw < 1 || limitRaw > 50) {
    throw createError(400, 'BadRequest', 'Limit must be an integer between 1 and 50.');
  }

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limitRaw));
  const start = (pageRaw - 1) * limitRaw;
  const pagedItems = items.slice(start, start + limitRaw);

  return {
    items: pagedItems,
    filters: { q, employment, sort, order },
    pagination: {
      page: pageRaw,
      limit: limitRaw,
      total,
      totalPages,
      hasPrev: pageRaw > 1,
      hasNext: pageRaw < totalPages
    }
  };
}

async function getVacancyById(id) {
  return vacanciesRepository.findById(id);
}

async function createVacancy(data) {
  validateBusinessRules(data);

  const duplicate = await vacanciesRepository.findDuplicate(data.title, data.company, data.city);
  if (duplicate) {
    throw createError(409, 'Conflict', 'A vacancy with the same title, company, and city already exists.', {
      title: 'Duplicate vacancy for this company and city.'
    });
  }

  const now = new Date().toISOString();
  const vacancy = {
    id: crypto.randomUUID(),
    title: data.title.trim(),
    company: data.company.trim(),
    city: data.city.trim(),
    employment: data.employment.trim(),
    salaryFrom: Number(data.salaryFrom),
    salaryTo: Number(data.salaryTo),
    remote: normalizeRemote(data.remote),
    deadline: data.deadline.trim(),
    createdAt: now,
    updatedAt: now
  };

  return vacanciesRepository.create(vacancy);
}

async function updateVacancy(id, data) {
  const existing = await vacanciesRepository.findById(id);
  if (!existing) {
    throw createError(404, 'NotFound', 'Vacancy not found.');
  }

  validateBusinessRules(data, id);

  const duplicate = await vacanciesRepository.findDuplicate(data.title, data.company, data.city);
  if (duplicate && duplicate.id !== id) {
    throw createError(409, 'Conflict', 'A vacancy with the same title, company, and city already exists.', {
      title: 'Duplicate vacancy for this company and city.'
    });
  }

  const updates = {
    title: data.title.trim(),
    company: data.company.trim(),
    city: data.city.trim(),
    employment: data.employment.trim(),
    salaryFrom: Number(data.salaryFrom),
    salaryTo: Number(data.salaryTo),
    remote: normalizeRemote(data.remote),
    deadline: data.deadline.trim(),
    updatedAt: new Date().toISOString()
  };

  return vacanciesRepository.update(id, updates);
}

async function deleteVacancy(id) {
  const deleted = await vacanciesRepository.remove(id);
  if (!deleted) {
    throw createError(404, 'NotFound', 'Vacancy not found.');
  }
  return true;
}

module.exports = {
  ALLOWED_EMPLOYMENT,
  ALLOWED_SORT_FIELDS,
  ALLOWED_ORDERS,
  vacancySchema,
  listVacancies,
  getVacancyById,
  createVacancy,
  updateVacancy,
  deleteVacancy
};
