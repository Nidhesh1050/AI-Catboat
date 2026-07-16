const mongoose = require("mongoose");

exports.connectDB = async () => {
    console.log("Inside connectDB");

    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Mongo Connected");
    } catch (err) {
        console.log("Mongo Error:", err);
    }
};
