const vacanciesService = require('../services/vacancies.service');

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const isApi = req.originalUrl.startsWith('/api/');

  if (status >= 500) {
    console.error(err.stack || err);
  }

  const safeMessage = status >= 500 ? 'Internal Server Error' : err.message;

  if (isApi) {
    const payload = {
      error: err.name || 'Error',
      message: safeMessage
    };
    if (err.fieldErrors) payload.fields = err.fieldErrors;
    return res.status(status).json(payload);
  }

  if ((status === 400 || status === 409) && req.method === 'POST' && req.originalUrl.startsWith('/vacancies') && err.fieldErrors) {
    const isEdit = /^\/vacancies\/[^/]+$/.test(req.originalUrl);
    return res.status(status).render('vacancies/form', {
      title: isEdit ? 'Edit Vacancy' : 'Add Vacancy',
      mode: isEdit ? 'edit' : 'create',
      action: isEdit ? `/vacancies/${req.params.id}` : '/vacancies',
      vacancy: { ...(req.item || {}), ...(req.body || {}) },
      employments: vacanciesService.ALLOWED_EMPLOYMENT,
      errors: err.fieldErrors,
      formError: safeMessage
    });
  }

  return res.status(status).render('error', {
    title: `Error ${status}`,
    status,
    errorName: err.name || 'Error',
    message: safeMessage,
    fieldErrors: err.fieldErrors || null
  });
}

module.exports = errorHandler;
