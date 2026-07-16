const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    address: {
        type: String,
        trim: true
    },
    age: {
        type: Number,
        min: 0
    },
    picture: {
        type: String
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true //ek user ka ek hi profile
    }
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);