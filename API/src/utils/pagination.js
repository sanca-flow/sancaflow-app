const { z } = require('zod');
const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

function parsePagination(query) {
  const { page, limit } = querySchema.parse(query);
  return { page, limit, offset: (page - 1) * limit };
}

module.exports = { parsePagination };
