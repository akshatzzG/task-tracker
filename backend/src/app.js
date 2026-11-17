const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pinoHttp = require("pino-http");
const mongoose = require("mongoose");
const environment = require("./config/environment");
const logger = require("./config/logger");
const authRoutes = require("./routes/auth.routes");
const taskRoutes = require("./routes/task.routes");
const mongoSanitizeMiddleware = require("./middleware/mongo-sanitize.middleware");
const notFoundMiddleware = require("./middleware/not-found.middleware");
const errorMiddleware = require("./middleware/error.middleware");

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        if (!origin || environment.corsOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    credentials: true
}));
app.use(pinoHttp({ logger }));
app.use(express.json({ limit: "16kb", strict: true }));
app.use(mongoSanitizeMiddleware);

app.get("/health", (req, res) => {
    const databaseReady = mongoose.connection.readyState === 1;
    res.status(databaseReady ? 200 : 503).json({
        success: databaseReady,
        data: { status: databaseReady ? "ok" : "unavailable", database: databaseReady ? "connected" : "disconnected" }
    });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;