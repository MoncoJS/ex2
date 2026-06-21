const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    firstName: String,
    lastName: String,
    gender: String,
    age: Number,
    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    },
    image: String
}, {
    timestamps: true
})

module.exports = mongoose.model('users', userSchema)