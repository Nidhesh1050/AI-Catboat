const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./config/db').connectDB;
const app = express();
const cors = require('cors');
const cookieParser = require('cookie-parser');


const port = process.env.PORT || 3000;
const frontendUrl = process.env.FRONTEND_URL || 'https://ai-catboat-4wjny002y-nidhesh1050s-projects.vercel.app';

console.log("Server Started");
console.log("MONGO_URI =", process.env.MONGO_URI);


const mongoose = require("mongoose");

connectDB();

setTimeout(() => {
    console.log("Mongo Ready State:", mongoose.connection.readyState);
}, 5000);

app.use(cookieParser());
app.use(cors({
    origin: frontendUrl,
    credentials: true
}));
app.use(express.json());
app.use('/', require('./route'));

connectDB();

app.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
})
