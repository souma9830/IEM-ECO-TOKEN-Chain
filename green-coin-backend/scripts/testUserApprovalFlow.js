require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');
const userModel = require('../src/models/user.model.js');
const panchayatModel = require('../src/models/panchayat.model.js');

async function runTest() {
  try {
    console.log("Connecting to database...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected.");

    const timestamp = Date.now();
    const panchayatName = `Panchayat_${timestamp}`;
    const adminEmail = `admin_${timestamp}@panchayat.gov.in`;
    const citizenEmail = `citizen_${timestamp}@gmail.com`;
    const adminRollNo = `admin_mob_${timestamp}`;
    const citizenRollNo = `cit_mob_${timestamp}`;
    
    // 1. Create and approve Panchayat directly in database
    console.log("Creating approved Panchayat in DB...");
    const panchayat = await panchayatModel.create({
      name: panchayatName,
      region: "Test Region",
      contactEmail: "admin@test.gov.in",
      location: "12.34, 56.78",
      status: "approved"
    });
    console.log("Panchayat created & approved:", panchayat._id);

    // 2. Register local Admin via auth API
    console.log("Registering local Admin via API...");
    const adminRegRes = await axios.post('http://localhost:3000/api/auth/register', {
      name: "Local Admin",
      email: adminEmail,
      password: "password123",
      rollNo: adminRollNo,
      role: "admin",
      panchayat: panchayat._id.toString()
    });
    console.log("Admin registered ID:", adminRegRes.data.user._id);

    // 3. Register Citizen via auth API (should be pending by default)
    console.log("Registering Citizen via API...");
    const citizenRegRes = await axios.post('http://localhost:3000/api/auth/register', {
      name: "Citizen User",
      email: citizenEmail,
      password: "password123",
      rollNo: citizenRollNo,
      role: "user",
      panchayat: panchayat._id.toString()
    });
    const citizenId = citizenRegRes.data.user._id;
    console.log("Citizen registered (should be pending) ID:", citizenId);

    // 4. Try to log in as Citizen -> Should be rejected (403 status code)
    console.log("Attempting to login as pending Citizen...");
    try {
      await axios.post('http://localhost:3000/api/auth/login', {
        identifier: citizenEmail,
        password: "password123"
      });
      console.error("FAIL: Pending citizen login succeeded when it should have failed!");
      process.exit(1);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        console.log("SUCCESS: Pending citizen login blocked with status 403:", err.response.data.message);
      } else {
        console.error("FAIL: Expected 403 status code, got:", err.response ? err.response.status : err.message);
        process.exit(1);
      }
    }

    // 5. Log in as Admin to obtain session cookie
    console.log("Logging in as Admin...");
    const adminLoginRes = await axios.post('http://localhost:3000/api/auth/login', {
      identifier: adminEmail,
      password: "password123"
    });
    console.log("Admin logged in successfully:", adminLoginRes.data.user.name);
    
    // Extract session cookie
    const cookies = adminLoginRes.headers['set-cookie'];
    if (!cookies || cookies.length === 0) {
      console.error("FAIL: No session cookie returned on login!");
      process.exit(1);
    }
    const cookieHeader = cookies.map(c => c.split(';')[0]).join('; ');
    console.log("Extracted Cookie Header:", cookieHeader);

    // 6. Admin approves Citizen status
    console.log(`Approving Citizen (ID: ${citizenId}) status to 'approved'...`);
    const approveRes = await axios.patch(`http://localhost:3000/api/admin/students/${citizenId}/status`, {
      status: "approved"
    }, {
      headers: {
        Cookie: cookieHeader
      }
    });
    console.log("Status update response:", approveRes.data.message);

    // 7. Try to log in as Citizen again -> Should succeed (200)
    console.log("Attempting to login as approved Citizen...");
    const citizenLoginSuccessRes = await axios.post('http://localhost:3000/api/auth/login', {
      identifier: citizenEmail,
      password: "password123"
    });
    console.log("SUCCESS: Approved citizen logged in successfully! Name:", citizenLoginSuccessRes.data.user.name);

    // Cleanup test data
    console.log("Cleaning up test data from DB...");
    await userModel.deleteOne({ email: adminEmail });
    await userModel.deleteOne({ email: citizenEmail });
    await panchayatModel.deleteOne({ _id: panchayat._id });
    console.log("Cleanup complete.");

    await mongoose.disconnect();
    console.log("All tests passed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Test failed with error:", err.message);
    if (err.response) {
      console.error("Response data:", err.response.data);
    }
    process.exit(1);
  }
}

runTest();
