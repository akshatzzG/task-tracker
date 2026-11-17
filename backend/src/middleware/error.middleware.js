const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const logger = require("../config/logger");

function errorMiddleware(error, req, res, next) {
    if (res.headersSent) return next(error);

    let apiError = error;
    if (error instanceof mongoose.Error.CastError) {
        apiError = new ApiError(400, "Invalid resource identifier");
    } else if (error instanceof mongoose.Error.ValidationError) {
        apiError = new ApiError(400, "Database validation failed", Object.values(error.errors).map(({ path, message }) => ({ field: path, message })));
    } else if (error?.code === 11000) {
        apiError = new ApiError(409, "An account with this email already exists");
    } else if (error?.type === "entity.parse.failed") {
        apiError = new ApiError(400, "Malformed JSON request body");
    } else if (error?.type === "entity.too.large") {
        apiError = new ApiError(413, "Request body is too large");
    } else if (!(error instanceof ApiError)) {
        apiError = new ApiError(500, "Internal server error");
    }

    if (apiError.statusCode >= 500) {
        logger.error({ err: error, requestId: req.id }, "Request failed");
    }

    return res.status(apiError.statusCode || 500).json({
        success: false,
        message: apiError.statusCode ? apiError.message : "Internal server error",
        errors: apiError.errors || []
    });
}

module.exports = errorMiddleware;