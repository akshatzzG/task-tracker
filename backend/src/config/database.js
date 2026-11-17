const mongoose = require("mongoose");
const environment = require("./environment");

mongoose.set("sanitizeFilter", true);

async function connectDatabase(uri = environment.mongoUri) {
    await mongoose.connect(uri, {
        autoIndex: !environment.isProduction,
        serverSelectionTimeoutMS: 5000
    });
    return mongoose.connection;
}

async function disconnectDatabase() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}

module.exports = { connectDatabase, disconnectDatabase };