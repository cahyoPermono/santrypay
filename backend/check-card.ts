import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const cardUid = 'CARD-123-NEW';
  const student = await prisma.student.findUnique({
    where: { cardUid },
    include: { wallet: true },
  });

  console.log('--- Card Check: ' + cardUid + ' ---');
  if (!student) {
    console.log('Status: NOT FOUND');
  } else {
    console.log('Student:', student.name);
    console.log('Status: ' + (student.isActive ? 'ACTIVE' : 'INACTIVE'));
    if (student.wallet) {
      console.log('Wallet Balance:', student.wallet.balance);
    } else {
      console.log('Wallet: NONE');
    }
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
