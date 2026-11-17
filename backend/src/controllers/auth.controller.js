const authService = require("../services/auth.service");
const ApiResponse = require("../utils/ApiResponse");

async function register(req, res) {
    const result = await authService.register(req.body);
    const response = new ApiResponse(201, "Account created", result);
    return res.status(response.statusCode).json(response.body);
}

async function login(req, res) {
    const result = await authService.login(req.body);
    const response = new ApiResponse(200, "Signed in", result);
    return res.status(response.statusCode).json(response.body);
}

async function getCurrentUser(req, res) {
    const response = new ApiResponse(200, "Current user", req.user.toSafeJSON());
    return res.status(response.statusCode).json(response.body);
}

async function logout(req, res) {
    await authService.logout(req.user);
    const response = new ApiResponse(200, "Signed out");
    return res.status(response.statusCode).json(response.body);
}

module.exports = { register, login, getCurrentUser, logout };