require('dotenv').config();
const mongoose = require('mongoose');
const panchayatModel = require('../src/models/panchayat.model.js');

async function createPanchayat() {
    // Get command line arguments
    const args = process.argv.slice(2);
    const name = args[0];
    const region = args[1] || "";
    const contactEmail = args[2] || "";
    const location = args[3] || "";

    if (!name) {
        console.error("Error: Please provide a Panchayat name.");
        console.log("Usage: node scripts/createPanchayat.js \"<Name>\" \"[Region]\" \"[Contact Email]\" \"[Location]\"");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to database successfully.");

        const existing = await panchayatModel.findOne({ name });
        if (existing) {
            console.log(`Panchayat with name "${name}" already exists:`, existing._id);
            process.exit(0);
        }

        const newPanchayat = new panchayatModel({
            name,
            region,
            contactEmail,
            location
        });

        await newPanchayat.save();
        console.log(`Successfully registered Panchayat "${name}"!`);
        console.log("ID:", newPanchayat._id);
        process.exit(0);
    } catch (err) {
        console.error("Failed to register Panchayat:", err.message);
        process.exit(1);
    }
}

createPanchayat();
