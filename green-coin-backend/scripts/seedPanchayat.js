require('dotenv').config();
const mongoose = require('mongoose');


const userModel = require('../src/models/user.model.js');
const panchayatModel = require('../src/models/panchayat.model.js');
const dustbinModel = require('../src/models/dustbin.model.js');

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // 1. Create a Panchayat
        const panchayat = new panchayatModel({
            name: "Demo Panchayat",
            region: "Region 1",
            contactEmail: "admin@demopanchayat.gov.in"
        });
        await panchayat.save();
        console.log("Created Panchayat:", panchayat._id);

        // 2. Create Central Admin
        const centralAdmin = new userModel({
            name: "Central Authority",
            email: "central@gov.in",
            password: "centralpassword123",
            role: "central_admin",
            // No panchayat assigned
        });
        await centralAdmin.save();
        console.log("Created Central Admin:", centralAdmin.email);

        // 3. Create Panchayat Admin
        const panchayatAdmin = new userModel({
            name: "Local Admin",
            email: "admin@demopanchayat.gov.in",
            password: "adminpassword123",
            role: "admin",
            panchayat: panchayat._id
        });
        await panchayatAdmin.save();
        console.log("Created Panchayat Admin:", panchayatAdmin.email);

        // 4. Create User (Citizen)
        const citizen = new userModel({
            name: "John Citizen",
            email: "john@example.com",
            password: "userpassword123",
            role: "user",
            rollNo: "9876543210", // Mobile number stored in rollNo
            panchayat: panchayat._id
        });
        await citizen.save();
        console.log("Created Citizen:", citizen.email);

        // 5. Create a Dustbin for the Panchayat
        const dustbin = new dustbinModel({
            name: "Bin 01",
            capacity: 100,
            location: "Main Square",
            panchayat: panchayat._id
        });
        await dustbin.save();
        console.log("Created Dustbin:", dustbin._id);

        console.log("Seeding complete!");
        process.exit(0);

    } catch (err) {
        console.error("Error seeding:", err);
        process.exit(1);
    }
}

seed();
