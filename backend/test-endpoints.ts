
import axios from 'axios';

async function test() {
  try {
    // 1. Login to get token
    const loginRes = await axios.post('http://localhost:3000/auth/login', {
      username: 'kantin_siti',
      pin: '123456'
    });
    const token = loginRes.data.access_token;
    console.log('Login OK, Token acquired.');

    // 2. Test Stats
    console.log('Testing GET /transactions/merchant/stats...');
    const statsRes = await axios.get('http://localhost:3000/transactions/merchant/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Stats Check:', statsRes.status, statsRes.data);

  } catch (e: any) {
    if (e.response) {
      console.log('Error Response:', e.response.status, e.response.data);
    } else {
      console.log('Error:', e.message);
    }
  }
}

test();
