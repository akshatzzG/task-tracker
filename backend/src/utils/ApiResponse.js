class ApiResponse {
    constructor(statusCode, message, data = null, meta) {
        this.statusCode = statusCode;
        this.body = {
            success: true,
            message,
            data,
            ...(meta ? { meta } : {})
        };
    }
}

module.exports = ApiResponse;