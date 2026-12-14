const config = require('../config');

function calculate({ gross }, rates = config) {
  const pension = gross * rates.PENSION_RATE;
  const medical = gross * rates.MEDICAL_RATE;
  const taxableIncome = Math.max(0, gross - pension - medical - rates.STANDARD_DEDUCTION);
  const incomeTax = taxableIncome * rates.TAX_RATE;
  const netSalary = gross - pension - medical - incomeTax;
  const category = taxableIncome > 0.005 ? 'taxable' : 'tax-free';

  return {
    pension,
    medical,
    standardDeduction: rates.STANDARD_DEDUCTION,
    taxableIncome,
    incomeTax,
    netSalary,
    category,
  };
}

function roundResult(result) {
  const rounded = {};
  for (const [key, value] of Object.entries(result)) {
    rounded[key] = typeof value === 'number' ? Math.round(value * 100) / 100 : value;
  }
  return rounded;
}

module.exports = { calculate, roundResult };
