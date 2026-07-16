const mongoose = require("mongoose");

exports.connectDB = async () => {
    try {
        await mongoose.connect(
            "mongodb+srv://nidheshnigam1050_db_user:iGjgtnaMkvN4qnBt@cluster0.phphyjm.mongodb.net/test16?retryWrites=true&w=majority"
        );

        console.log("Mongo Connected");
    } catch (err) {
        console.error("Mongo Error:", 'error aa rha hai yaha pe');
    }
};