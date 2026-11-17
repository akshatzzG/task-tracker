const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const environment = require("../config/environment");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 80
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        unique: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    tokenVersion: {
        type: Number,
        default: 0,
        select: false
    }
}, { timestamps: true, versionKey: false });

userSchema.methods.verifyPassword = function verifyPassword(candidate) {
    return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
    return { id: this.id, name: this.name, email: this.email, createdAt: this.createdAt };
};

userSchema.statics.hashPassword = function hashPassword(password) {
    return bcrypt.hash(password, environment.bcryptSaltRounds);
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);