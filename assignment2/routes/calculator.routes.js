const express = require('express');
const router = express.Router();
const calculatorController = require('../controllers/calculator.controller');

router.get('/', calculatorController.renderCalculator);

module.exports = router;
