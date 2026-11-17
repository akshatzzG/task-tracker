process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/task-tracker-test";
process.env.JWT_SECRET = "test-only-jwt-secret-with-at-least-32-characters";
process.env.JWT_EXPIRES_IN = "15m";

const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const { disconnectDatabase, connectDatabase } = require("../src/config/database");
const User = require("../src/models/user.model");
const Task = require("../src/models/task.model");

let mongoServer;

async function registerUser(overrides = {}) {
    const response = await request(app)
        .post("/api/v1/auth/register")
        .send({ name: "Test User", email: "test@example.com", password: "StrongPassword123", ...overrides });
    return response;
}

async function authenticatedUser(email = "test@example.com") {
    const registration = await registerUser({ email });
    return { token: registration.body.data.accessToken, user: registration.body.data.user };
}

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    await Promise.all([User.init(), Task.init()]);
});

afterEach(async () => {
    await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
});

afterAll(async () => {
    await disconnectDatabase();
    if (mongoServer) await mongoServer.stop();
});

describe("authentication", () => {
    test("registers users without exposing password data", async () => {
        const response = await registerUser();

        expect(response.status).toBe(201);
        expect(response.body.data.user).toMatchObject({ name: "Test User", email: "test@example.com" });
        expect(response.body.data.user.password).toBeUndefined();
        expect(response.body.data.accessToken).toEqual(expect.any(String));
        expect(await User.findOne({ email: "test@example.com" }).select("+password")).toMatchObject({
            password: expect.not.stringMatching(/^StrongPassword123$/)
        });
    });

    test("rejects duplicate emails and invalid credentials", async () => {
        await registerUser();
        const duplicate = await registerUser();
        const validLogin = await request(app).post("/api/v1/auth/login").send({
            email: "test@example.com",
            password: "StrongPassword123"
        });
        const invalidLogin = await request(app).post("/api/v1/auth/login").send({
            email: "test@example.com",
            password: "WrongPassword123"
        });

        expect(duplicate.status).toBe(409);
        expect(validLogin.status).toBe(200);
        expect(validLogin.body.data.accessToken).toEqual(expect.any(String));
        expect(invalidLogin.status).toBe(401);
        expect(invalidLogin.body).toMatchObject({ success: false, message: "Invalid email or password", errors: [] });
    });

    test("returns a generic error when the database is unavailable", async () => {
        jest.spyOn(User, "findOne").mockReturnValue({
            select: jest.fn().mockRejectedValue(new Error("Database unavailable"))
        });

        const response = await request(app).post("/api/v1/auth/login").send({
            email: "test@example.com",
            password: "StrongPassword123"
        });

        expect(response.status).toBe(500);
        expect(response.body).toMatchObject({
            success: false,
            message: "Internal server error",
            errors: []
        });
        expect(JSON.stringify(response.body)).not.toContain("Database unavailable");
    });

    test("returns current user and invalidates access token on logout", async () => {
        const { token } = await authenticatedUser();
        const current = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`);
        const logout = await request(app).post("/api/v1/auth/logout").set("Authorization", `Bearer ${token}`);
        const afterLogout = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`);

        expect(current.status).toBe(200);
        expect(logout.status).toBe(200);
        expect(afterLogout.status).toBe(401);
    });

    test("rejects malformed bearer tokens", async () => {
        const response = await request(app)
            .get("/api/v1/auth/me")
            .set("Authorization", "Bearer invalid.token.value");

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Invalid access token");
    });

    test("validates registration input", async () => {
        const response = await request(app).post("/api/v1/auth/register").send({
            name: "A",
            email: "not-an-email",
            password: "weak"
        });

        expect(response.status).toBe(400);
        expect(response.body.errors.length).toBeGreaterThan(0);
    });
});

describe("request errors", () => {
    test("returns 413 when the JSON body exceeds the configured limit", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({ payload: "x".repeat(17 * 1024) });

        expect(response.status).toBe(413);
        expect(response.body).toMatchObject({
            success: false,
            message: "Request body is too large",
            errors: []
        });
    });
});

describe("tasks", () => {
    test("requires authentication and validates task input", async () => {
        const unauthorized = await request(app).get("/api/v1/tasks");
        const { token } = await authenticatedUser();
        const invalid = await request(app)
            .post("/api/v1/tasks")
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "", userId: new mongoose.Types.ObjectId() });
        const emptyUpdate = await request(app)
            .patch(`/api/v1/tasks/${new mongoose.Types.ObjectId()}`)
            .set("Authorization", `Bearer ${token}`)
            .send({});

        expect(unauthorized.status).toBe(401);
        expect(invalid.status).toBe(400);
        expect(emptyUpdate.status).toBe(400);
    });

    test("creates, retrieves, updates, and deletes a task", async () => {
        const { token } = await authenticatedUser();
        const created = await request(app)
            .post("/api/v1/tasks")
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "Ship API", description: "<strong>Initial release</strong><script>hidden</script>", priority: "high" });
        const taskId = created.body.data._id;
        const retrieved = await request(app)
            .get(`/api/v1/tasks/${taskId}`)
            .set("Authorization", `Bearer ${token}`);
        const updated = await request(app)
            .patch(`/api/v1/tasks/${taskId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "completed" });
        const deleted = await request(app)
            .delete(`/api/v1/tasks/${taskId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(created.status).toBe(201);
        expect(created.body.data).toMatchObject({ title: "Ship API", description: "Initial release", status: "pending", priority: "high" });
        expect(retrieved.status).toBe(200);
        expect(updated.body.data.status).toBe("completed");
        expect(deleted.status).toBe(200);
    });

    test("prevents cross-user reads, updates, and deletes", async () => {
        const owner = await authenticatedUser("owner@example.com");
        const other = await authenticatedUser("other@example.com");
        const created = await request(app)
            .post("/api/v1/tasks")
            .set("Authorization", `Bearer ${owner.token}`)
            .send({ title: "Private task" });
        const taskId = created.body.data._id;
        const headers = { Authorization: `Bearer ${other.token}` };

        const read = await request(app).get(`/api/v1/tasks/${taskId}`).set(headers);
        const update = await request(app).patch(`/api/v1/tasks/${taskId}`).set(headers).send({ title: "Changed" });
        const deletion = await request(app).delete(`/api/v1/tasks/${taskId}`).set(headers);

        expect(read.status).toBe(404);
        expect(update.status).toBe(404);
        expect(deletion.status).toBe(404);
        expect(await Task.countDocuments({})).toBe(1);
    });

    test("filters, searches, sorts, and paginates only the authenticated user's tasks", async () => {
        const { token } = await authenticatedUser();
        const headers = { Authorization: `Bearer ${token}` };
        await request(app).post("/api/v1/tasks").set(headers).send({ title: "Write report", status: "completed", priority: "high" });
        await request(app).post("/api/v1/tasks").set(headers).send({ title: "Review report", status: "pending", priority: "low" });
        await request(app).post("/api/v1/tasks").set(headers).send({ title: "Report follow-up", status: "completed", priority: "high" });
        await request(app).post("/api/v1/tasks").set(headers).send({ title: "Other work", status: "completed", priority: "low" });

        const filtered = await request(app)
            .get("/api/v1/tasks?status=completed&priority=high&search=report&sortBy=createdAt&sortOrder=asc&page=1&limit=1")
            .set(headers);
        const secondPage = await request(app)
            .get("/api/v1/tasks?status=completed&priority=high&search=report&sortBy=createdAt&sortOrder=asc&page=2&limit=1")
            .set(headers);

        expect(filtered.status).toBe(200);
        expect(filtered.body.data).toHaveLength(1);
        expect(filtered.body.data[0].title).toBe("Write report");
        expect(filtered.body.meta).toMatchObject({ page: 1, limit: 1, total: 2, totalPages: 2 });
        expect(secondPage.body.data[0].title).toBe("Report follow-up");
    });
});