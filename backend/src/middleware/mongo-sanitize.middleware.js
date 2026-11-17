const ApiError = require("../utils/ApiError");

function containsUnsafeKeys(value) {
    if (!value || typeof value !== "object") return false;
    return Object.entries(value).some(([key, child]) =>
        key.startsWith("$") || key.includes(".") || containsUnsafeKeys(child)
    );
}

function mongoSanitizeMiddleware(req, res, next) {
    if (containsUnsafeKeys(req.body) || containsUnsafeKeys(req.query)) {
        return next(new ApiError(400, "Request contains unsupported fields"));
    }
    return next();
}

module.exports = mongoSanitizeMiddleware;