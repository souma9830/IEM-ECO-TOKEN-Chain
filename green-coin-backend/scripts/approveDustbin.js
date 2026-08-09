require('dotenv').config();
const mongoose = require('mongoose');
const dustbinModel = require('../src/models/dustbin.model.js');

async function approveDustbins() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        const res = await dustbinModel.updateMany({}, { status: "approved" });
        console.log("Dustbins approved:", res.modifiedCount);

        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
}

approveDustbins();
