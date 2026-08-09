require('dotenv').config();
const mongoose = require('mongoose');
const panchayatModel = require('../src/models/panchayat.model.js');
const userModel = require('../src/models/user.model.js');

async function approveDemo() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // Approve all Panchayats
        const res1 = await panchayatModel.updateMany({}, { status: "approved" });
        console.log("Panchayats approved:", res1.modifiedCount);

        // Approve all admins
        const res2 = await userModel.updateMany({ role: "admin" }, { status: "approved" });
        console.log("Admins approved:", res2.modifiedCount);

        // Approve John Citizen
        const res3 = await userModel.updateOne({ email: "john@example.com" }, { status: "approved" });
        console.log("John Citizen approved:", res3.modifiedCount);

        console.log("Done!");
        process.exit(0);
    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
}

approveDemo();
