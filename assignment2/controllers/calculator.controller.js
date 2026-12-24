const config = require('../config/config');
const { calculateNetSalary } = require('../lib/calculator');

function renderCalculator(req, res) {
  const { gross, deduction } = req.query;
  if (gross === undefined && deduction === undefined) {
    return res.render('calculator', {
      title: 'Net Salary Calculator',
      values: { gross: '', deduction: config.salary.standardDeduction },
      calculation: null,
      error: ''
    });
  }

  try {
    const calculation = calculateNetSalary(gross, deduction);
    return res.render('calculator', {
      title: 'Net Salary Calculator',
      values: {
        gross: gross || '',
        deduction: deduction !== undefined && deduction !== '' ? deduction : config.salary.standardDeduction
      },
      calculation,
      error: ''
    });
  } catch (err) {
    return res.status(400).render('calculator', {
      title: 'Net Salary Calculator',
      values: {
        gross: gross || '',
        deduction: deduction !== undefined && deduction !== '' ? deduction : config.salary.standardDeduction
      },
      calculation: null,
      error: err.message
    });
  }
}

function apiCalculate(req, res) {
  const { gross, deduction } = req.query;
  const calculation = calculateNetSalary(gross, deduction);
  res.json(calculation);
}

module.exports = {
  renderCalculator,
  apiCalculate
};
