const express = require('express');
const route = express.Router();
const app = express();
const userController = require('./controller/userController');
const chatController = require('./controller/chatController');
const conversationController = require('./controller/conversationController');
const characterController = require('./controller/characterController');
const merilifeController = require('./controller/merilifeController');


const multer = require("multer");


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});
const upload = multer({ storage });


//User routes
route.get('/test', userController.test);
route.get('/', userController.users);
route.post('/register', userController.register);
route.put('/updatedata', userController.updatedata);
route.delete('/deleteuser', userController.deleteuser);
route.post('/profile/', upload.single("picture"), userController.profile);
route.post('/login', userController.loginController);
route.post('/logout', userController.logoutController);
route.post('/forgot-password', userController.forgotPasswordController);
route.post('/verify-forgot-password-otp', userController.verifyForgotPasswordOtp);
route.post('/reset-password', userController.resetpassword);
route.post('/refresh-token', userController.refreshToken);


//Chat route
route.post('/chat', chatController.chat);
route.get('/chat-history', chatController.getChatHistory);

//Conversation routes
route.post('/conversation', conversationController.createConversation);
route.get('/conversation', conversationController.getConversations);
route.delete('/conversation-delete', conversationController.deleteConversation);

// Character routes
route.post('/character', characterController.createCharacter);
route.get('/character', characterController.getCharacters);
route.post('/select-character', characterController.selectCharacter);

//meri life api

//route.get('/wed', merilifeController.wed);

module.exports = route;