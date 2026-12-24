const vacanciesService = require('../services/vacancies.service');

async function loadItem(req, res, next) {
  const item = await vacanciesService.getVacancyById(req.params.id);
  if (!item) {
    const err = new Error('Vacancy not found.');
    err.status = 404;
    err.name = 'NotFound';
    return next(err);
  }
  req.item = item;
  res.locals.item = item;
  next();
}

module.exports = loadItem;
