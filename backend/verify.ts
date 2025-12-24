import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

async function main() {
  try {
    // 1. Merchant Login
    console.log('1. Logging in Merchant...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'kantin_siti',
      pin: '123456',
    });
    const token = loginRes.data.access_token;
    console.log('   Success! Token received.');

    // 2. Initiate Topup (Parent)
    console.log('2. Initiating Topup...');
    const studentQuery = await axios.post(`${BASE_URL}/transactions/topup/initiate`, {
      student_id: 'eeb29fdb-a584-462f-a32e-c86da0ac90d9', // Hardcoded ID from Seed
      amount: 100000,
    });
    const refId = studentQuery.data.reference_id;
    console.log(`   Success! VA: ${studentQuery.data.va_number}, Ref: ${refId}`);

    // 3. Webhook (Payment Success)
    console.log('3. Simulating Webhook...');
    await axios.post(`${BASE_URL}/transactions/webhook/payment`, {
      reference_id: refId,
    });
    console.log('   Success! Payment confirmed.');

    // 4. Purchase (Merchant)
    console.log('4. Making Purchase...');
    const purchaseRes = await axios.post(
      `${BASE_URL}/transactions/purchase`,
      {
        card_uid: '04A23C9E',
        amount: 15000,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    console.log('   Success! Purchase Result:', purchaseRes.data);

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

main();
