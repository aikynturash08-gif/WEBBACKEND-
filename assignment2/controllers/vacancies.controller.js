const vacanciesService = require('../services/vacancies.service');

async function renderList(req, res) {
  const result = await vacanciesService.listVacancies(req.query);
  const msgMap = {
    created: 'Vacancy created.',
    updated: 'Vacancy updated.',
    deleted: 'Vacancy deleted.'
  };
  res.render('vacancies/list', {
    title: 'Vacancies',
    vacancies: result.items,
    filters: result.filters,
    pagination: result.pagination,
    employments: vacanciesService.ALLOWED_EMPLOYMENT,
    sortFields: vacanciesService.ALLOWED_SORT_FIELDS,
    message: msgMap[req.query.msg] || ''
  });
}

function renderNewForm(req, res) {
  res.render('vacancies/form', {
    title: 'Add Vacancy',
    mode: 'create',
    action: '/vacancies',
    vacancy: {},
    employments: vacanciesService.ALLOWED_EMPLOYMENT,
    errors: {},
    formError: ''
  });
}

async function handleCreate(req, res) {
  const created = await vacanciesService.createVacancy(req.body);
  res.redirect(303, `/vacancies/${created.id}?msg=created`);
}

function renderShow(req, res) {
  const msgMap = {
    created: 'Vacancy created.',
    updated: 'Vacancy updated.'
  };
  res.render('vacancies/show', {
    title: req.item.title,
    vacancy: req.item,
    message: msgMap[req.query.msg] || ''
  });
}

function renderEditForm(req, res) {
  res.render('vacancies/form', {
    title: `Edit: ${req.item.title}`,
    mode: 'edit',
    action: `/vacancies/${req.item.id}`,
    vacancy: req.item,
    employments: vacanciesService.ALLOWED_EMPLOYMENT,
    errors: {},
    formError: ''
  });
}

async function handleUpdate(req, res) {
  const updated = await vacanciesService.updateVacancy(req.params.id, req.body);
  res.redirect(303, `/vacancies/${updated.id}?msg=updated`);
}

async function handleDelete(req, res) {
  await vacanciesService.deleteVacancy(req.params.id);
  res.redirect(303, '/vacancies?msg=deleted');
}

async function apiList(req, res) {
  const result = await vacanciesService.listVacancies(req.query);
  res.json(result.items);
}

function apiShow(req, res) {
  res.json(req.item);
}

module.exports = {
  renderList,
  renderNewForm,
  handleCreate,
  renderShow,
  renderEditForm,
  handleUpdate,
  handleDelete,
  apiList,
  apiShow
};
