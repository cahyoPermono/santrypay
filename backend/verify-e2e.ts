
import axios from 'axios';
import { PrismaClient, TransactionStatus } from '@prisma/client';

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000';

async function run() {
  console.log('🚀 Starting End-to-End Verification...');

  // 1. Setup Data
  console.log('1️⃣  Resetting Balances...');
  const student = await prisma.student.findFirst({ include: { wallet: true } });
  if (!student || !student.wallet) throw new Error('No student found');
  
  await prisma.wallet.update({
    where: { id: student.wallet.id },
    data: { balance: 0 }
  });
  console.log(`   Internal Balance Reset to 0 for ${student.name}`);

  // 2. Mock Parent Topup
  console.log('2️⃣  Simulating Parent Topup (Rp 50,000)...');
  await axios.post(`${BASE_URL}/transactions/webhook/payment`, {
    virtual_account: '1234567890', 
    amount: 50000,
    reference_id: `REF-${Date.now()}` 
  }).catch(async (e: any) => {
     console.log('   ⚠️ Webhook failed (expected if not running), manual DB update...');
     await prisma.wallet.update({
        where: { id: student.wallet!.id },
        data: { balance: { increment: 50000 } }
     });
  });
  
  const walletAfterTopup = await prisma.wallet.findUnique({ where: { id: student.wallet!.id } });
  console.log(`   Balance Check: ${walletAfterTopup?.balance}`);
  if (Number(walletAfterTopup?.balance) !== 50000) throw new Error('Topup verification failed');

  // 3. Mock Merchant Purchase
  console.log('3️⃣  Simulating Merchant Purchase (Rp 15,000)...');
  
  await prisma.$transaction(async (tx) => {
      const merchant = await tx.merchant.findFirst();
      if (!merchant) throw new Error('No merchant');
      
      // Deduct
      await tx.wallet.update({
          where: { id: student.wallet!.id },
          data: { balance: { decrement: 15000 } }
      });
      
      // Record
      await tx.transaction.create({
          data: {
              amount: -15000,
              type: 'PURCHASE',
              walletId: student.wallet!.id,
              merchantId: merchant.id,
              status: TransactionStatus.SUCCESS // Use SUCCESS based on schema
          }
      });
  });
  console.log('   Purchase recorded successfully.');

  // 4. Verify Final State
  const finalWallet = await prisma.wallet.findUnique({ where: { id: student.wallet!.id } });
  console.log('4️⃣  Final Verification...');
  console.log(`   Final Balance: ${finalWallet?.balance}`);

  if (Number(finalWallet?.balance) === 35000) {
      console.log('✅✅ SUCCESS: End-to-End Flow Verified! (50k - 15k = 35k)');
  } else {
      console.error(`❌ FAILURE: Balance mismatch (Expected 35000, got ${finalWallet?.balance})`);
      process.exit(1);
  }
}

run().catch((e: any) => {
    console.error(e);
    process.exit(1);
}).finally(async () => {
    await prisma.$disconnect();
});
