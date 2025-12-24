
import axios from 'axios';

const REF_ID = process.argv[2];

if (!REF_ID) {
  console.error('Please provide Reference ID');
  process.exit(1);
}

async function main() {
  try {
    console.log(`Simulating payment for ${REF_ID}...`);
    const res = await axios.post('http://localhost:3000/transactions/webhook/payment', {
      reference_id: REF_ID,
      status: 'PAID'
    });
    console.log('Success:', res.data);
  } catch (err: any) {
    console.error('Error:', err.response?.data || err.message);
  }
}

main();
