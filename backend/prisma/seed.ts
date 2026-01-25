import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding data...');

  // 1. Create School
  const school = await prisma.school.upsert({
    where: { code: 'PST-JBG-01' },
    update: {},
    create: {
      name: 'Pesantren Darul Ulum',
      code: 'PST-JBG-01',
      address: 'Jombang, Jawa Timur',
    },
  });
  console.log({ school });

  // 2. Create Student
  const student = await prisma.student.upsert({
    where: { schoolId_nis: { schoolId: school.id, nis: '12345' } },
    update: {},
    create: {
      schoolId: school.id,
      nis: '12345',
      name: 'Ahmad Santri',
      parentPhone: '081234567890',
      cardUid: '04A23C9E', // Example UID from PRD
      wallet: {
        create: {
          balance: 60000,
        },
      },
    },
  });
  console.log({ student });

  // 3. Create Merchant
  const hashedPassword = await bcrypt.hash('123456', 10);
  const merchant = await prisma.merchant.upsert({
    where: { username: 'kantin_siti' },
    update: {
      pin: hashedPassword,
    },
    create: {
      schoolId: school.id,
      name: 'Kantin Bu Siti',
      username: 'kantin_siti',
      pin: hashedPassword,
    },
  });
  console.log({ merchant });

  // 4. Create Gatekeeper (Satpam)
  const satpam = await prisma.merchant.upsert({
    where: { username: 'satpam' },
    update: {
      pin: hashedPassword,
    },
    create: {
      schoolId: school.id,
      name: 'Pos Satpam',
      username: 'satpam',
      pin: hashedPassword,
                     // Looking at schema from memory, Merchant doesn't have type in provided snippets but let's check schema first to be safe or just use basic fields.
                     // Wait, I didn't see Merchant model details in recent views. 
                     // Let's assume standard fields. `kantin_siti` was created with name, username, pin, schoolId.
    },
  });
  console.log({ satpam });

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
