const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/auth.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { registerSchema, loginSchema } = require("../validators/auth.validator");
const environment = require("../config/environment");

const router = express.Router();
const authenticationLimiter = rateLimit({
    windowMs: environment.authRateLimitWindowMs,
    limit: environment.authRateLimitMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many authentication attempts", errors: [] }
});

router.post("/register", authenticationLimiter, validate(registerSchema), asyncHandler(authController.register));
router.post("/login", authenticationLimiter, validate(loginSchema), asyncHandler(authController.login));
router.get("/me", authenticate, asyncHandler(authController.getCurrentUser));
router.post("/logout", authenticate, asyncHandler(authController.logout));

module.exports = router;