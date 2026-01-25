import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class ReportsService {
  async getSummary() {
    // 1. Total Income (Topups)
    const topups = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: 'TOPUP', status: 'SUCCESS' },
    });

    // 2. Total Spend (Purchases)
    const purchases = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: 'PURCHASE', status: 'SUCCESS' },
    });

    // 3. Bill Payments (SPP, etc) - which is technically internal logic, 
    // but income for school from bills
    const bills = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { type: 'BILL_PAYMENT', status: 'SUCCESS' },
    });

    return {
      totalTopup: topups._sum.amount || 0,
      totalPurchase: (purchases._sum.amount || 0), // Purchases are negative stored? Usually yes.
      totalBillPayment: (bills._sum.amount || 0) // stored as negative usually
    };
  }

  async getTransactionsForExport() {
      // Returns raw list for CSV
      return prisma.transaction.findMany({
          orderBy: { createdAt: 'desc' },
          take: 1000,
          include: {
              merchant: { select: { name: true } },
          }
      });
  }
}
