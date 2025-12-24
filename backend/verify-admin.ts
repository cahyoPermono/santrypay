import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

async function main() {
  try {
    console.log('--- Schools API ---');
    // 1. Create School
    const schoolRes = await axios.post(`${BASE_URL}/schools`, {
      name: 'Pesantren Tebuireng',
      code: 'PST-TBI-01',
      address: 'Jombang',
    });
    console.log('Created School:', schoolRes.data);
    const schoolId = schoolRes.data.id;

    // 2. List Schools
    const schoolsRes = await axios.get(`${BASE_URL}/schools`);
    console.log('All Schools:', schoolsRes.data.length);

    console.log('\n--- Cards Pairing API ---');
    // 3. Tap Card (POS)
    await axios.post(`${BASE_URL}/cards/tap`, { uid: 'CARD-123-NEW' });
    console.log('Tapped Card: CARD-123-NEW');

    // 4. Poll Card (Web Admin)
    const latestTap = await axios.get(`${BASE_URL}/cards/latest-tap`);
    console.log('Latest Tap from Redis:', latestTap.data);

    console.log('\n--- Students API ---');
    // 5. Create Student
    const studentRes = await axios.post(`${BASE_URL}/students`, {
      name: 'Budi Santoso',
      nis: '998877',
      schoolId: schoolId,
      parentPhone: '0855555555',
    });
    console.log('Created Student:', studentRes.data);
    const studentId = studentRes.data.id;

    // 6. Assign Card to Student
    await axios.put(`${BASE_URL}/students/${studentId}`, {
      cardUid: latestTap.data.uid,
    });
    console.log('Assigned Card to Student');

    // 7. Verify Assignment
    const studentsList = await axios.get(`${BASE_URL}/students`);
    const updatedStudent = studentsList.data.find((s: any) => s.id === studentId);
    console.log('Updated Student CardUID:', updatedStudent.cardUid);

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

main();
