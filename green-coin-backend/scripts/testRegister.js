const axios = require('axios');

async function testRegister() {
    try {
        const uniqueEmail = `test_${Date.now()}@example.com`;
        const uniqueRollNo = `${Math.floor(1000000000 + Math.random() * 9000000000)}`;
        
        console.log("Attempting registration with:", { uniqueEmail, uniqueRollNo });
        const res = await axios.post('http://localhost:3000/api/auth/register', {
            name: "Test User",
            email: uniqueEmail,
            password: "password123",
            rollNo: uniqueRollNo
        });
        
        console.log("Success! Status:", res.status);
        console.log("Response:", res.data);
    } catch (err) {
        console.error("Failed! Status:", err.response?.status);
        console.error("Response:", err.response?.data);
    }
}

testRegister();
