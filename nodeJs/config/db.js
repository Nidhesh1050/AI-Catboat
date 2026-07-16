const mongoose = require("mongoose");

exports.connectDB = async () => {
    try {
        console.log("Connecting to MongoDB...");
        console.log("URI exists:", !!process.env.MONGO_URI);

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");
    } catch (err) {
        console.error(" MongoDB Connection Error:");
        console.error(err);
        process.exit(1);
    }
};