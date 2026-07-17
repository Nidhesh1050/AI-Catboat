const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('./config/db').connectDB;
const app = express();
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const port = process.env.PORT || 3000;
const frontendUrl = process.env.FRONTEND_URL || 'https://ai-catboat-4wjny002y-nidhesh1050s-projects.vercel.app';

app.use(cookieParser());
app.use(cors({
    origin: frontendUrl,
    credentials: true
}));
app.use(express.json());
app.use('/', require('./route'));

const start = async () => {
    try {
        await connectDB();
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
};

start();
