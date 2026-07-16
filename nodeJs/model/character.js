const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    personality: {
        type: String, // romantic, caring, funny etc
        required: true
    },
    mood: {
        type: String,
        default: "happy"
    },
    avatar: {
        type: String // image URL
    }
}, { timestamps: true });

module.exports = mongoose.model('Character', characterSchema);