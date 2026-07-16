const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    mobile: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['ADMIN', 'USER'],
        default: 'USER'
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    refresh_token: {
        type: String,
        default: ''
    },

    forgot_password_otp: {
        type: String,
        default: ''
    },

    forgot_password_expiry: {
        type: String,
        default: ''
    },

    selectedCharacter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Character',
        default: null
    },

    memory: {
        name: {
            type: String,
            default: ''
        },
        mood: {
            type: String,
            default: 'normal'
        },
        likes: {
            type: [String],
            default: []
        }
    },

    // 🔥 subscription / payment status
    isPremium: {
        type: Boolean,
        default: false
    },

    premiumExpiry: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);