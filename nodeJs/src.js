const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./config/db').connectDB;
const app = express();
const cors = require('cors');
const cookieParser = require('cookie-parser');


const port = process.env.PORT || 3000;
const frontendUrl = process.env.FRONTEND_URL || 'https://ai-catboat-4wjny002y-nidhesh1050s-projects.vercel.app';


const mongoose = require("mongoose");

mongoose.connection.on("connected", () => {
    console.log("🟢 Mongoose connected");
});

mongoose.connection.on("error", (err) => {
    console.log("🔴 Mongoose error:", err);
});

mongoose.connection.on("disconnected", () => {
    console.log("🟡 Mongoose disconnected");
});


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
