require('dotenv').config();
const mongoose = require('mongoose');
const userModel = require('../src/models/user.model.js');
const panchayatModel = require('../src/models/panchayat.model.js');

async function assignAdmin() {
    const args = process.argv.slice(2);
    const email = args[0];
    const panchayatNameOrId = args[1];

    if (!email || !panchayatNameOrId) {
        console.error("Error: Please provide both the user's email and the Panchayat name/ID.");
        console.log("Usage: node scripts/assignAdmin.js <user-email> \"<panchayat-name-or-id>\"");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to database successfully.");

        // Find user
        const user = await userModel.findOne({ email: email.toLowerCase() });
        if (!user) {
            console.error(`Error: User with email "${email}" not found.`);
            process.exit(1);
        }

        // Find Panchayat
        let panchayat;
        if (mongoose.Types.ObjectId.isValid(panchayatNameOrId)) {
            panchayat = await panchayatModel.findById(panchayatNameOrId);
        } else {
            panchayat = await panchayatModel.findOne({ name: panchayatNameOrId });
        }

        if (!panchayat) {
            console.error(`Error: Panchayat "${panchayatNameOrId}" not found.`);
            console.log("Available Panchayats:");
            const list = await panchayatModel.find({}, 'name _id');
            list.forEach(p => console.log(` - Name: "${p.name}", ID: ${p._id}`));
            process.exit(1);
        }

        // Update user
        user.role = 'admin';
        user.panchayat = panchayat._id;
        await user.save();

        console.log(`\nSuccess! User "${user.name}" (${user.email}) is now an Admin assigned to Panchayat "${panchayat.name}".`);
        console.log(`User ID: ${user._id}`);
        console.log(`Panchayat ID: ${panchayat._id}`);
        process.exit(0);
    } catch (err) {
        console.error("Operation failed:", err.message);
        process.exit(1);
    }
}

assignAdmin();
