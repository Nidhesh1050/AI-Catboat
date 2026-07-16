const User = require('../model/user.js');
const Profile = require('../model/profile');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const generatedAccessToken = require('../utils/generatedAccessToken.js');
const genertedRefreshToken = require('../utils/generatedRefreshToken.js');
const generatedOtp = require('../utils/generatedOtp.js');
const forgotPasswordTemplate = require('../utils/forgotPasswordTemplate.js');
const { sendEmail } = require('../config/sendEmail.js');


const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
};

const sendSuccess = (res, status, message, data = null) => {
    return res.status(status).json({
        success: true,
        error: false,
        message,
        data
    });
};

const sendError = (res, status, message) => {
    return res.status(status).json({
        success: false,
        error: true,
        message
    });
};

//const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);



exports.test = async (req, res) => {
    try {
        return sendSuccess(res, 200, 'Test successfully.');
    } catch (err) {
        console.error(err);
        return sendError(res, 500, 'Internal Server Error!');
    }
};


exports.users = async (req, res) => {
    try {
        const userId = req.query._id;

        if (userId) {
            // if (!isValidObjectId(userId)) {
            //     return sendError(res, 400, 'Invalid user id.');
            // }

            const user = await User.findById(userId).select('-password -refresh_token -forgot_password_otp');
            if (!user) {
                return sendError(res, 404, 'User not found.');
            }

            return sendSuccess(res, 200, 'User fetched successfully.', user);
        }

        const users = await User.find().select('-password -refresh_token -forgot_password_otp');
        return sendSuccess(res, 200, 'Users fetched successfully.', users);
    } catch (err) {
        console.error(err);
        return sendError(res, 500, 'Internal Server Error!');
    }
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, confirmPassword, mobile } = req.body;

        if (!name || !email || !password || !confirmPassword || !mobile) {
            return sendError(res, 400, 'Provide required fields: name, email, password, confirmPassword and mobile.');
        }

        if (password !== confirmPassword) {
            return sendError(res, 400, 'Password and confirm password do not match.');
        }

        if (password.length < 8) {
            return sendError(res, 400, 'Password must be at least 8 characters.');
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const checkEmail = await User.findOne({ email: normalizedEmail });
        if (checkEmail) {
            return sendError(res, 409, 'Email already exists. Use a different email.');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name: String(name).trim(),
            email: normalizedEmail,
            password: hashedPassword,
            mobile: String(mobile).trim()
        });

        const saveItem = await newUser.save();
        const safeUser = saveItem.toObject();
        delete safeUser.password;

        return sendSuccess(res, 201, 'User registered successfully.', safeUser);
    } catch (error) {
        return sendError(res, 500, error.message || 'Internal Server Error!');
    }
};

exports.updatedata = async (req, res) => {
    try {
        const userId = req.query._id;
        if (!userId || !isValidObjectId(userId)) {
            return sendError(res, 400, 'Valid user id is required.');
        }

        const allowedUpdates = ['name', 'mobile', 'selectedCharacter', 'isPremium', 'premiumExpiry'];
        const updatePayload = {};

        for (const key of allowedUpdates) {
            if (Object.prototype.hasOwnProperty.call(req.body, key)) {
                updatePayload[key] = req.body[key];
            }
        }

        if (Object.keys(updatePayload).length === 0) {
            return sendError(res, 400, 'No valid fields provided for update.');
        }

        const updateUser = await User.findByIdAndUpdate(
            userId,
            updatePayload,
            { new: true, runValidators: true }
        );

        if (!updateUser) {
            return sendError(res, 404, 'User not found!');
        }

        const safeUser = updateUser.toObject();
        delete safeUser.password;
        return sendSuccess(res, 200, 'User updated successfully!', safeUser);
    } catch (error) {
        return sendError(res, 500, error.message || 'Internal Server Error!');
    }
};

exports.deleteuser = async (req, res) => {
    try {
        const userId = req.query._id;
        if (!userId || !isValidObjectId(userId)) {
            return sendError(res, 400, 'Valid user id is required.');
        }

        const deletedUser = await User.findByIdAndDelete(userId);
        if (!deletedUser) {
            return sendError(res, 404, 'User not found.');
        }

        return sendSuccess(res, 200, 'User deleted successfully.', { _id: deletedUser._id });
    } catch (err) {
        return sendError(res, 500, err.message || 'Internal Server Error!');
    }
};

exports.profile = async (req, res) => {
    try {
        const { address, age, userId } = req.body;
        if (!address || !age || !userId) {
            return sendError(res, 400, 'Provide required fields: address, age and userId.');
        }
        if (!isValidObjectId(userId)) {
            return sendError(res, 400, 'Invalid user id.');
        }

        const userExists = await User.exists({ _id: userId });
        if (!userExists) {
            return sendError(res, 404, 'User not found for provided userId.');
        }

        const profileList = new Profile({
            address,
            age,
            picture: req.file ? req.file.filename : null,
            userId
        });

        const profileDetails = await profileList.save();
        return sendSuccess(res, 201, 'Profile created successfully.', profileDetails);
    } catch (err) {
        return sendError(res, 500, err.message || 'Internal Server Error!');
    }
};

exports.loginController = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return sendError(res, 400, 'Provide email and password.');
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return sendError(res, 401, 'Invalid email or password.');
        }

        const checkPassword = await bcrypt.compare(password.trim(), user.password);
        if (!checkPassword) {
            return sendError(res, 401, 'Invalid email or password.');
        }

        const accessToken = await generatedAccessToken(user._id);
        const refreshToken = await genertedRefreshToken(user._id);

        res.cookie('accessToken', accessToken, COOKIE_OPTIONS);
        res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

        return sendSuccess(res, 200, 'Login successfully.', {
            accessToken,
            refreshToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile,
                role: user.role
            }
        });
    } catch (error) {
        return sendError(res, 500, error.message || 'Internal Server Error!');
    }
};

exports.logoutController = async (req, res) => {
    try {
        const userId = req.userId;
        // if (!userId || !isValidObjectId(userId)) {
        //     return sendError(res, 401, 'Unauthorized user.');
        // }

        res.clearCookie('accessToken', COOKIE_OPTIONS);
        res.clearCookie('refreshToken', COOKIE_OPTIONS);

        await User.findByIdAndUpdate(userId, { refresh_token: '' });
        return sendSuccess(res, 200, 'Logout successfully.');
    } catch (error) {
        return sendError(res, 500, error.message || 'Internal Server Error!');
    }
};

exports.forgotPasswordController = async (request, response) => {
    try {
        const { email } = request.body;
        if (!email) {
            return sendError(response, 400, 'Email is required.');
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return sendError(response, 404, 'Email not available.');
        }

        const otp = generatedOtp();
        const expireTime = Date.now() + 60 * 60 * 1000;

        await User.findByIdAndUpdate(user._id, {
            forgot_password_otp: String(otp),
            forgot_password_expiry: new Date(expireTime).toISOString()
        });

        await sendEmail({
            sendTo: normalizedEmail,
            subject: 'Forgot password from AI chatbot',
            html: forgotPasswordTemplate({
                name: user.name,
                otp
            })
        });

        return sendSuccess(response, 200, 'Check your email for OTP.');
    } catch (error) {
        return sendError(response, 500, error.message || 'Internal Server Error!');
    }
};

exports.verifyForgotPasswordOtp = async (request, response) => {
    try {
        const { email, otp } = request.body;

        if (!email || !otp) {
            return sendError(response, 400, 'Provide required fields: email and otp.');
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return sendError(response, 404, 'Email not available.');
        }

        const expiry = user.forgot_password_expiry ? new Date(user.forgot_password_expiry).getTime() : 0;
        if (!expiry || expiry < Date.now()) {
            return sendError(response, 400, 'OTP is expired.');
        }

        if (String(otp) !== String(user.forgot_password_otp)) {
            return sendError(response, 400, 'Invalid OTP.');
        }

        await User.findByIdAndUpdate(user._id, {
            forgot_password_otp: '',
            forgot_password_expiry: ''
        });

        return sendSuccess(response, 200, 'OTP verified successfully.');
    } catch (error) {
        return sendError(response, 500, error.message || 'Internal Server Error!');
    }
};

exports.resetpassword = async (request, response) => {
    try {
        const { email, newPassword, confirmPassword } = request.body;

        if (!email || !newPassword || !confirmPassword) {
            return sendError(response, 400, 'Provide required fields: email, newPassword, confirmPassword.');
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return sendError(response, 404, 'Email is not available.');
        }

        if (newPassword !== confirmPassword) {
            return sendError(response, 400, 'newPassword and confirmPassword must be the same.');
        }

        if (newPassword.length < 8) {
            return sendError(response, 400, 'Password must be at least 8 characters.');
        }

        const hashPassword = await bcrypt.hash(newPassword, 10);
        await User.findByIdAndUpdate(user._id, {
            password: hashPassword,
            forgot_password_otp: '',
            forgot_password_expiry: '',
            refresh_token: ''
        });

        return sendSuccess(response, 200, 'Password updated successfully.');
    } catch (error) {
        return sendError(response, 500, error.message || 'Internal Server Error!');
    }
};

exports.refreshToken = async (req, res) => {
    try {
    
        const authHeader = req.headers.authorization;
        const bearerToken = authHeader?.startsWith('Bearer')
            ? authHeader.split(' ')[1]
            : null;

        const refreshToken = req.cookies?.refreshToken || bearerToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing"
            });
        }

        const decoded = jwt.verify(
            refreshToken,
            process.env.SECRET_KEY_REFRESH_TOKEN
        );

        const user = await User.findById(decoded.id);

        if (!user || user.refresh_token !== refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token"
            });
        }

        const newAccessToken = generatedAccessToken(user._id);

        return res.json({
            success: true,
            accessToken: newAccessToken
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
