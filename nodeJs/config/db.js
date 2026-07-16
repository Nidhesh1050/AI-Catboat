const mongoose = require("mongoose");

app.get("/db-test", (req, res) => {
    res.json({
        readyState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        database: mongoose.connection.name
    });
});