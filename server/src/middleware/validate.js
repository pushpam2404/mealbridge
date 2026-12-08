import { HttpError } from '../utils/httpError.js';

export function parseSchema(schema, value) {
  const result = schema.safeParse(value);
  if (result.success) { return result.data; }
  const fields = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  throw new HttpError(400, 'Some fields need fixing', fields);
}

// Parses req[source] with a zod schema and replaces it with the parsed value.
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const data = parseSchema(schema, req[source]);
  if (source === 'query') { req.validQuery = data; }
  else { req[source] = data; }
  next();
};
