import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const cardUid = 'CARD-123-NEW';
  const student = await prisma.student.findUnique({
    where: { cardUid },
    include: { wallet: true },
  });

  if (student && student.wallet) {
    await prisma.wallet.update({
      where: { id: student.wallet.id },
      data: { balance: 50000 },
    });
    console.log('Topup successful. New Balance: 50000');
  } else {
    console.log('Student or wallet not found');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
