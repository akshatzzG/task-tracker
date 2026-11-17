const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const environment = require("../config/environment");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const authenticate = asyncHandler(async (req, res, next) => {
    const authorization = req.get("authorization");
    if (!authorization || !authorization.startsWith("Bearer ")) {
        throw new ApiError(401, "Authentication required");
    }

    let payload;
    try {
        payload = jwt.verify(authorization.slice(7), environment.jwtSecret, {
            algorithms: ["HS256"],
            issuer: "task-tracker-api",
            audience: "task-tracker-client"
        });
    } catch (error) {
        if (error.name === "TokenExpiredError") throw new ApiError(401, "Access token expired");
        if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
            throw new ApiError(401, "Invalid access token");
        }
        throw error;
    }

    const user = await User.findById(payload.sub).select("+tokenVersion");
    if (!user || user.tokenVersion !== payload.tokenVersion) {
        throw new ApiError(401, "Invalid access token");
    }

    req.user = user;
    return next();
});

module.exports = authenticate;