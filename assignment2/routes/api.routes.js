const express = require('express');
const router = express.Router();
const vacanciesController = require('../controllers/vacancies.controller');
const calculatorController = require('../controllers/calculator.controller');
const loadItem = require('../middlewares/load-item');

router.get('/vacancies', vacanciesController.apiList);
router.get('/vacancies/:id', loadItem, vacanciesController.apiShow);
router.get('/calculate', calculatorController.apiCalculate);

module.exports = router;
