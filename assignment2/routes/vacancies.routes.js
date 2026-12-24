const express = require('express');
const router = express.Router();
const vacanciesController = require('../controllers/vacancies.controller');
const vacanciesService = require('../services/vacancies.service');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');

router.get('/', vacanciesController.renderList);
router.get('/new', vacanciesController.renderNewForm);
router.post('/', validate(vacanciesService.vacancySchema), vacanciesController.handleCreate);
router.get('/:id', loadItem, vacanciesController.renderShow);
router.get('/:id/edit', loadItem, vacanciesController.renderEditForm);
router.post('/:id', loadItem, validate(vacanciesService.vacancySchema), vacanciesController.handleUpdate);
router.post('/:id/delete', loadItem, vacanciesController.handleDelete);

module.exports = router;
