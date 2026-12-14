const { MIN_GROSS, MAX_GROSS } = require('../config');

function validate(input) {
  const errors = {};
  const values = {};
  const raw = (input.get('gross') ?? '').trim();

  if (raw === '') {
    errors.gross = 'Gross salary is required';
  } else if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    errors.gross = 'Gross salary must be a number with at most 2 decimals';
  } else if (Number(raw) < MIN_GROSS || Number(raw) > MAX_GROSS) {
    errors.gross = `Gross salary must be between ${MIN_GROSS} and ${MAX_GROSS} KZT`;
  } else {
    values.gross = Number(raw);
  }

  return { ok: Object.keys(errors).length === 0, values, errors };
}

module.exports = { validate };
