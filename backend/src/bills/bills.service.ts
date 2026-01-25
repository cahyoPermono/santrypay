import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CreateBillDto } from './dto/create-bill.dto';

const prisma = new PrismaClient();

@Injectable()
export class BillsService {
  async create(dto: CreateBillDto) {
    const student = await prisma.student.findUnique({
      where: { id: dto.studentId },
    });
    if (!student) throw new NotFoundException('Student not found');

    return prisma.bill.create({
      data: {
        studentId: dto.studentId,
        title: dto.title,
        amount: dto.amount,
        dueDate: new Date(dto.dueDate),
        status: 'UNPAID',
      },
    });
  }

  async findAllByStudent(studentId: string) {
    return prisma.bill.findMany({
      where: { studentId },
      orderBy: { dueDate: 'asc' },
    });
  }

  async findAllForAdmin() {
    return prisma.bill.findMany({
      include: {
        student: { select: { name: true, nis: true, school: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async pay(billId: string, studentId: string) {
    const bill = await prisma.bill.findUnique({
      where: { id: billId },
    });

    if (!bill) throw new NotFoundException('Bill not found');
    if (bill.studentId !== studentId) throw new BadRequestException('Not authorized');
    if (bill.status === 'PAID') throw new BadRequestException('Bill already paid');

    return prisma.$transaction(async (tx) => {
        // 1. Lock Wallet
        const wallet = await tx.wallet.findUnique({
            where: { studentId },
        });

        if (!wallet) throw new NotFoundException('Wallet not found');
        if (Number(wallet.balance) < Number(bill.amount)) {
            throw new BadRequestException('Insufficient balance');
        }

        // 2. Deduct Balance
        await tx.wallet.update({
            where: { id: wallet.id },
            data: { balance: { decrement: bill.amount } },
        });

        // 3. Mark Bill as Paid
        const updatedBill = await tx.bill.update({
            where: { id: billId },
            data: { status: 'PAID', paidAt: new Date() },
        });

        // 4. Create Transaction Record
        await tx.transaction.create({
            data: {
                walletId: wallet.id,
                amount: -bill.amount,
                type: 'BILL_PAYMENT',
                status: 'SUCCESS',
                // Optional: Store billId in metadata or a new column if needed
            }
        });

        return updatedBill;
    });
  }
}
