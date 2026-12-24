function validate(schema) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = {};

    for (const [field, rules] of Object.entries(schema)) {
      const raw = body[field];

      if (rules.type === 'boolean') {
        continue;
      }

      const strVal = raw === undefined || raw === null ? '' : String(raw).trim();

      if (rules.required && strVal === '') {
        errors[field] = `${field} is required.`;
        continue;
      }

      if (strVal === '') continue;

      if (rules.type === 'string') {
        if (rules.min !== undefined && strVal.length < rules.min) {
          errors[field] = `${field} must be at least ${rules.min} characters.`;
        } else if (rules.max !== undefined && strVal.length > rules.max) {
          errors[field] = `${field} must be at most ${rules.max} characters.`;
        }
      } else if (rules.type === 'number') {
        const num = Number(strVal);
        if (Number.isNaN(num)) {
          errors[field] = `${field} must be a valid number.`;
        } else if (rules.min !== undefined && num < rules.min) {
          errors[field] = `${field} must be at least ${rules.min}.`;
        } else if (rules.max !== undefined && num > rules.max) {
          errors[field] = `${field} must be at most ${rules.max}.`;
        }
      } else if (rules.type === 'integer') {
        const num = Number(strVal);
        if (!Number.isInteger(num)) {
          errors[field] = `${field} must be an integer.`;
        } else if (rules.min !== undefined && num < rules.min) {
          errors[field] = `${field} must be at least ${rules.min}.`;
        } else if (rules.max !== undefined && num > rules.max) {
          errors[field] = `${field} must be at most ${rules.max}.`;
        }
      } else if (rules.type === 'date') {
        const parsed = Date.parse(strVal);
        if (Number.isNaN(parsed)) {
          errors[field] = `${field} must be a valid date.`;
        }
      } else if (rules.type === 'enum') {
        if (!Array.isArray(rules.values) || !rules.values.includes(strVal)) {
          errors[field] = `${field} must be one of: ${rules.values.join(', ')}.`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Validation failed.');
      err.status = 400;
      err.name = 'ValidationError';
      err.fieldErrors = errors;
      return next(err);
    }

    next();
  };
}

module.exports = validate;
