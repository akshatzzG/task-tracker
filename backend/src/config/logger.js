const pino = require("pino");
const environment = require("./environment");

const logger = pino({
    level: environment.nodeEnv === "development" ? "debug" : "info",
    redact: {
        paths: ["req.headers.authorization", "req.headers.cookie", "password", "req.body.password"],
        censor: "[REDACTED]"
    },
    base: { service: "task-tracker-api", environment: environment.nodeEnv },
    timestamp: pino.stdTimeFunctions.isoTime
});

module.exports = logger;