
import axios from 'axios';

async function main() {
  const loginRes = await axios.post('http://localhost:3000/auth/login', {
    username: 'kantin_siti',
    pin: '123456'
  });
  
  const token = loginRes.data.access_token;
  console.log('Login successful, token:', token ? 'OK' : 'FAIL');

  const statsRes = await axios.get('http://localhost:3000/transactions/merchant/stats', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('Stats:', statsRes.data);

  const historyRes = await axios.get('http://localhost:3000/transactions/merchant/history', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('History Count:', historyRes.data.length);
  if (historyRes.data.length > 0) {
    console.log('Latest Trx:', historyRes.data[0]);
  }
}

main().catch(e => console.error(e.response?.data || e.message));
