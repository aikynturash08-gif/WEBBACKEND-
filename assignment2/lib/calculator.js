const config = require('../config/config');

function calculateNetSalary(grossMonthlySalary, standardDeduction = config.salary.standardDeduction) {
  const gross = Number(grossMonthlySalary);
  const deduction = standardDeduction === undefined || standardDeduction === ''
    ? config.salary.standardDeduction
    : Number(standardDeduction);

  if (Number.isNaN(gross) || gross < 0) {
    const err = new Error('Gross monthly salary must be a non-negative number.');
    err.status = 400;
    throw err;
  }

  if (Number.isNaN(deduction) || deduction < 0) {
    const err = new Error('Standard deduction must be a non-negative number.');
    err.status = 400;
    throw err;
  }

  const pension = Number((gross * config.salary.pensionRate).toFixed(2));
  const medical = Number((gross * config.salary.medicalRate).toFixed(2));
  const taxableBase = Math.max(0, gross - pension - medical - deduction);
  const incomeTax = Number((taxableBase * config.salary.incomeTaxRate).toFixed(2));
  const netSalary = Number((gross - pension - medical - incomeTax).toFixed(2));

  return {
    gross,
    standardDeduction: deduction,
    pension,
    medical,
    taxableBase: Number(taxableBase.toFixed(2)),
    incomeTax,
    netSalary
  };
}

module.exports = { calculateNetSalary };
