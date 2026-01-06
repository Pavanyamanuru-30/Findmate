const axios = require('axios');

async function testDashboard() {
    const baseURL = 'http://localhost:4000/api';
    const email = 'test_dash_' + Date.now() + '@example.com';
    const password = 'password123';

    try {
        console.log('1️⃣ Registering/Logging in...');
        let token;
        try {
            const regRes = await axios.post(`${baseURL}/auth/register`, {
                name: 'Dashboard Tester',
                email,
                password,
                phone: '555-0199'
            });
            token = regRes.data.token;
            console.log('✅ Registered new user');
        } catch (e) {
            console.log('User might exist, logging in...');
            const loginRes = await axios.post(`${baseURL}/auth/login`, { email, password });
            token = loginRes.data.token;
            console.log('✅ Logged in');
        }

        const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

        console.log('2️⃣ Submitting an item...');
        const itemRes = await axios.post(`${baseURL}/items`, {
            type: 'lost',
            title: 'Lost Wallet',
            description: 'Black leather wallet',
            category: 'Accessories', // Testing the new category too
            location: 'Park',
            date: new Date().toISOString()
        }, authHeaders);
        console.log(`✅ Item created: ${itemRes.data._id}`);

        console.log('3️⃣ Fetching Dashboard Items...');
        const dashRes = await axios.get(`${baseURL}/items/user/my-items`, authHeaders);

        console.log(`📊 Items found: ${dashRes.data.length}`);
        if (dashRes.data.length > 0) {
            console.log('✅ API is working! Returned item:', dashRes.data[0].title);
        } else {
            console.error('❌ API returned empty list despite item creation!');
        }

    } catch (err) {
        console.error('❌ Test Failed:', err.message);
        if (err.response) console.error('Data:', err.response.data);
    }
}

testDashboard();
