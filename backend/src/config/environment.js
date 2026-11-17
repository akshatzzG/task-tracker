const dotenv = require("dotenv");
const { z } = require("zod");

dotenv.config();

const environmentSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\//, "must be a MongoDB URI"),
    JWT_SECRET: z.string().min(32, "must contain at least 32 characters"),
    JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/).default("15m"),
    CORS_ORIGIN: z.string().default("http://localhost:5173,http://localhost:5174"),
    AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
    AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(20),
    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12)
}).superRefine((environment, context) => {
    if (environment.NODE_ENV === "production" && environment.CORS_ORIGIN.split(",").includes("*")) {
        context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["CORS_ORIGIN"],
            message: "wildcard origins are not allowed in production"
        });
    }
});

const parsedEnvironment = environmentSchema.safeParse(process.env);

if (!parsedEnvironment.success) {
    const details = parsedEnvironment.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
}

const values = parsedEnvironment.data;

module.exports = Object.freeze({
    nodeEnv: values.NODE_ENV,
    isProduction: values.NODE_ENV === "production",
    port: values.PORT,
    mongoUri: values.MONGODB_URI,
    jwtSecret: values.JWT_SECRET,
    jwtExpiresIn: values.JWT_EXPIRES_IN,
    corsOrigins: values.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean),
    authRateLimitWindowMs: values.AUTH_RATE_LIMIT_WINDOW_MS,
    authRateLimitMax: values.AUTH_RATE_LIMIT_MAX,
    bcryptSaltRounds: values.BCRYPT_SALT_ROUNDS
});