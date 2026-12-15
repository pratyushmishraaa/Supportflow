import ApiError from '../utils/ApiError.js';

/**
 * Zod validation middleware factory.
 * Usage: validate(schema)  — validates req.body
 *        validate(schema, 'query') — validates req.query
 *        validate(schema, 'params') — validates req.params
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const message = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
      return next(new ApiError(400, message));
    }
    // Replace with parsed/coerced data
    req[source] = result.data;
    next();
  };
};

export default validate;
