/**
 * Pagination utility.
 *
 * parsePagination(req.query)  → { skip, take, page, limit }
 * paginatedResponse(data, total, { page, limit })  → response envelope
 */

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * Parse page/limit from query params with validation.
 * @param {object} query - req.query
 * @returns {{ skip: number, take: number, page: number, limit: number }}
 */
function parsePagination(query = {}) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  };
}

/**
 * Build a standardized paginated response.
 * @param {Array} data - The result rows
 * @param {number} total - Total count of matching rows
 * @param {{ page: number, limit: number }} pagination
 * @returns {{ success: true, data: Array, pagination: object }}
 */
function paginatedResponse(data, total, { page, limit }) {
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

module.exports = { parsePagination, paginatedResponse };
