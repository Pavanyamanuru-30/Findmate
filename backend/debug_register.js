const axios = require('axios');

async function testRegister() {
    try {
        const response = await axios.post('http://localhost:4000/api/auth/register', {
            name: 'Test User',
            email: 'test' + Date.now() + '@example.com',
            password: 'password123',
            phone: '1234567890'
        });
        console.log('✅ Registration Successful:', response.data);
    } catch (error) {
        console.error('❌ Registration Failed:', error.response ? error.response.data : error.message);
    }
}

testRegister();
