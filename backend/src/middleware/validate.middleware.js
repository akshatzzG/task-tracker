const ApiError = require("../utils/ApiError");

function validate(schema) {
    return function validateRequest(req, res, next) {
        const requestParts = {
            body: req.body,
            params: req.params,
            query: req.query
        };
        const allowedParts = new Set(Object.keys(schema.shape));
        const unexpectedPart = Object.entries(requestParts).find(([key, value]) =>
            !allowedParts.has(key) && value && Object.keys(value).length > 0
        );
        if (unexpectedPart) {
            return next(new ApiError(400, `Unexpected request ${unexpectedPart[0]}`));
        }
        const input = Object.fromEntries(Object.keys(schema.shape).map((key) => [key, requestParts[key]]));
        const result = schema.safeParse(input);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message
            }));
            return next(new ApiError(400, "Request validation failed", errors));
        }

        if (result.data.body) req.body = result.data.body;
        if (result.data.params) req.params = result.data.params;
        req.validatedQuery = result.data.query || {};
        return next();
    };
}

module.exports = validate;