const { connectDatabase, disconnectDatabase } = require("../config/database");
const Task = require("../models/task.model");
const User = require("../models/user.model");
const logger = require("../config/logger");

async function createIndexes() {
    try {
        await connectDatabase();
        await Promise.all([User.createIndexes(), Task.createIndexes()]);
        logger.info("Database indexes created");
    } finally {
        await disconnectDatabase();
    }
}

if (require.main === module) {
    createIndexes().catch((error) => {
        logger.error({ err: error }, "Database index creation failed");
        process.exitCode = 1;
    });
}

module.exports = createIndexes;