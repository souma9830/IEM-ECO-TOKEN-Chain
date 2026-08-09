require('dotenv').config();
const mongoose = require('mongoose');
const userModel = require('../src/models/user.model.js');
const dustbinModel = require('../src/models/dustbin.model.js');

async function test() {
    await mongoose.connect(process.env.MONGO_URI);
    
    const admin = await userModel.findOne({ email: "admin@demopanchayat.gov.in" });
    console.log("Admin Panchayat ID:", admin.panchayat);

    const dustbins = await dustbinModel.find({ panchayat: admin.panchayat });
    console.log("Dustbins found:", dustbins.length);

    const students = await userModel.find({ role: "user", panchayat: admin.panchayat });
    console.log("Citizens found:", students.length);
    
    process.exit(0);
}

test();
