const mongoose = require("mongoose");
const dns = require("dns").promises;




exports.connectDB = async () => {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error("MONGO_URI is not set. Add it in Render Environment Variables.");
    }
    try {
         
        await mongoose.connect(uri);

        console.log("Mongo Connected");
        console.log("Ready state:", mongoose.connection.readyState); // 1 = connected
    } catch (err) {
        console.error("Mongo connection failed:", err.message);
        throw err;
    }
};
