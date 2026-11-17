const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const environment = require("../config/environment");
const ApiError = require("../utils/ApiError");

async function register({ name, email, password }) {
    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ name, email, password: passwordHash });
    return { user: user.toSafeJSON(), accessToken: createAccessToken(user) };
}

async function login({ email, password }) {
    const user = await User.findOne({ email }).select("+password +tokenVersion");
    if (!user || !(await user.verifyPassword(password))) {
        throw new ApiError(401, "Invalid email or password");
    }

    return { user: user.toSafeJSON(), accessToken: createAccessToken(user) };
}

function createAccessToken(user) {
    return jwt.sign({ tokenVersion: user.tokenVersion }, environment.jwtSecret, {
        subject: user.id,
        algorithm: "HS256",
        expiresIn: environment.jwtExpiresIn,
        issuer: "task-tracker-api",
        audience: "task-tracker-client"
    });
}

async function logout(user) {
    await User.updateOne({ _id: user._id }, { $inc: { tokenVersion: 1 } });
}

module.exports = { register, login, createAccessToken, logout };