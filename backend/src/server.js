const app = require("./app");
const { connectDatabase, disconnectDatabase } = require("./config/database");
const environment = require("./config/environment");
const logger = require("./config/logger");

let server;
let shuttingDown = false;

async function shutdown(signal, exitCode = 0) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, "Shutting down");

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => error ? reject(error) : resolve());
            });
        }
        await disconnectDatabase();
    } catch (error) {
        logger.error({ err: error }, "Error during shutdown");
        exitCode = 1;
    }

    process.exitCode = exitCode;
}

async function startServer() {
    await connectDatabase();
    server = app.listen(environment.port, () => {
        logger.info({ port: environment.port }, "Task Tracker API listening");
    });

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("unhandledRejection", (reason) => {
        logger.fatal({ err: reason }, "Unhandled promise rejection");
        shutdown("unhandledRejection", 1);
    });
    process.on("uncaughtException", (error) => {
        logger.fatal({ err: error }, "Uncaught exception");
        shutdown("uncaughtException", 1);
    });

    return server;
}

if (require.main === module) {
    startServer().catch((error) => {
        logger.fatal({ err: error }, "Server startup failed");
        process.exitCode = 1;
    });
}

module.exports = { startServer, shutdown };