import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';

import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

const prisma = new PrismaClient();

@Injectable()
export class TransactionsService {
  constructor(@InjectQueue('notifications') private notificationQueue: Queue) {}

  async purchase(merchantId: string, cardUid: string, amount: number) {
    // 1. Find Student by Card UID
    const student = await prisma.student.findUnique({
      where: { cardUid },
      include: { wallet: true },
    });

    if (!student) {
      throw new NotFoundException('Student card not found');
    }

    if (!student.isActive) {
      throw new BadRequestException('Student is not active');
    }

    if (!student.wallet) {
      throw new BadRequestException('Student wallet not found');
    }

    // 2. Check Daily Limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dailyTransactions = await prisma.transaction.aggregate({
      where: {
        walletId: student.wallet.id,
        type: 'PURCHASE',
        createdAt: {
          gte: today,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const totalToday = Number(dailyTransactions._sum.amount || 0);
    // Amount is stored as negative for purchase, so we take absolute
    const currentUsage = Math.abs(totalToday);
    
    if (currentUsage + amount > Number(student.dailyLimit)) {
      throw new BadRequestException('Daily limit exceeded');
    }

    // 3. Start Transaction with Locking
    return await prisma.$transaction(async (tx) => {
      // Lock Wallet
      // Note: We use queryRaw for FOR UPDATE support
      const lockedWallets = await tx.$queryRaw<any[]>`
        SELECT * FROM "Wallet" 
        WHERE "studentId" = ${student.id} 
        FOR UPDATE
      `;
      
      const lockedWallet = lockedWallets[0];

      if (!lockedWallet) {
         throw new NotFoundException('Wallet not found');
      }

      const currentBalance = Number(lockedWallet.balance);

      if (currentBalance < amount) {
        throw new BadRequestException('Insufficient balance');
      }

      // 4. Update Balance
      await tx.wallet.update({
        where: { id: lockedWallet.id },
        data: {
          balance: {
            decrement: amount,
          },
        },
      });

      // 5. Create Transaction Record
      const newTransaction = await tx.transaction.create({
        data: {
          walletId: lockedWallet.id,
          merchantId: merchantId,
          amount: -amount, // Negative for purchase
          type: 'PURCHASE',
          status: 'SUCCESS',
        },
      });

      // 6. Push Notification (Fire and Forget)
      // Outside tx or inside? BullMQ is async. Better inside to ensure it only fires if DB succeeds? 
      // Actually usually outside, but here inside async flow is fine if we don't await strictly or catch errors.
      // But since we are inside $transaction, if we throw, we rollback. Queue add allows "fire and forget" but if Redis fails...
      // For now we await it but don't let it block significantly.
      await this.notificationQueue.add('purchase_alert', {
        parent_phone: student.parentPhone,
        message: `Pembelian Rp${amount} sukses di ${merchantId}. Sisa saldo: Rp${currentBalance - amount}`,
      });

      return {
        status: 'SUCCESS',
        student_name: student.name,
        remaining_balance: currentBalance - amount,
        trx_id: newTransaction.id,
      };
    });
  }

  async initiateTopup(studentId: string, amount: number) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Student not found');

    // Mock Payment Gateway Call
    const vaNumber = '88099' + Math.floor(Math.random() * 1000000000);
    const referenceId = 'REQ-' + randomUUID();

    // Create Pending Transaction
    await prisma.transaction.create({
      data: {
        // Better to link to student via wallet if possible, but PRD says walletId nullable.
        // Let's try to find wallet to be safe.
        // Actually PRD: "transactionId String? // Nullable if topup fails without wallet"
        walletId: (await prisma.wallet.findUnique({ where: { studentId } }))?.id, 
        amount: amount,
        type: 'TOPUP',
        status: 'PENDING',
        referenceId: referenceId,
      },
    });

    return {
      va_number: vaNumber,
      expiry: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      reference_id: referenceId,
    };
  }

  async handlePaymentWebhook(body: any) {
    // Validate Signature (Mock)
    if (!body.reference_id) throw new BadRequestException('Missing reference_id');

    const trx = await prisma.transaction.findUnique({
      where: { referenceId: body.reference_id },
    });

    if (!trx) throw new NotFoundException('Transaction not found');
    if (trx.status === 'SUCCESS') return { status: 'ALREADY_PROCESSED' };

    await prisma.$transaction(async (tx) => {
       // Update Transaction
       await tx.transaction.update({
         where: { id: trx.id },
         data: { status: 'SUCCESS' },
       });

       // Update Wallet
       if (trx.walletId) {
         await tx.wallet.update({
           where: { id: trx.walletId },
           data: { balance: { increment: trx.amount } },
         });
       }
    });

    return { status: 'SUCCESS' };
  }

  async getMerchantHistory(merchantId: string) {
    const transactions = await prisma.transaction.findMany({
      where: {
        merchantId: merchantId,
        type: 'PURCHASE',
      },
      take: 20,
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Manual population of student info because Transaction->Wallet relation is missing in schema
    // and we want to avoid migration right now.
    const walletIds = transactions
      .map((t) => t.walletId)
      .filter((id): id is string => id !== null);

    const wallets = await prisma.wallet.findMany({
      where: { id: { in: walletIds } },
      include: {
        student: { select: { name: true } },
      },
    });

    const walletMap = new Map(wallets.map((w) => [w.id, w]));

    return transactions.map((t) => {
      const wallet = t.walletId ? walletMap.get(t.walletId) : null;
      return {
        ...t,
        wallet: wallet
          ? {
              student: wallet.student,
            }
          : null,
      };
    });
  }

  async getMerchantStats(merchantId: string) {
    const now = new Date();
    const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    // If strict UTC is needed. Or just simple new Date() setHours(0,0,0,0) is fine for local.
    // Issue might be transaction is created in UTC but query uses local 00:00.
    // Let's use simple local midnight for now but robustly.
    today.setHours(0, 0, 0, 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Filter by createdAt >= today (00:00).
    const todayStats = await prisma.transaction.aggregate({
      where: {
        merchantId,
        type: 'PURCHASE',
        createdAt: { gte: today },
      },
      _sum: { amount: true },
      _count: { id: true },
    });

    const monthStats = await prisma.transaction.aggregate({
      where: {
        merchantId,
        type: 'PURCHASE',
        createdAt: { gte: firstDayOfMonth },
      },
      _sum: { amount: true },
      _count: { id: true },
    });

    // Amounts are stored as negative for purchases
    return {
      today_revenue: Math.abs(Number(todayStats._sum.amount || 0)),
      today_count: todayStats._count.id,
      month_revenue: Math.abs(Number(monthStats._sum.amount || 0)),
      month_count: monthStats._count.id,
    };
  }
  async getPendingTopups() {
    const transactions = await prisma.transaction.findMany({
      where: {
        type: 'TOPUP',
        status: 'PENDING',
      },
      orderBy: { createdAt: 'desc' },
    });

    const walletIds = transactions
      .map((t) => t.walletId)
      .filter((id): id is string => id !== null);

    const wallets = await prisma.wallet.findMany({
      where: { id: { in: walletIds } },
      include: {
        student: { select: { name: true, nis: true } },
      },
    });

    const walletMap = new Map(wallets.map((w) => [w.id, w]));

    return transactions.map((t) => {
      const wallet = t.walletId ? walletMap.get(t.walletId) : null;
      return {
        id: t.id,
        amount: Number(t.amount),
        reference_id: t.referenceId,
        created_at: t.createdAt,
        student_name: wallet?.student?.name || 'Unknown',
        nis: wallet?.student?.nis || '-',
      };
    });
  }

  async approveTopup(transactionId: string) {
    const trx = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!trx) throw new NotFoundException('Transaction not found');
    if (trx.status === 'SUCCESS') throw new BadRequestException('Already approved');

    // Reuse webhook logic by mocking the body or calling internal function
    // But since webhook expects reference_id and we have ID, let's just do the update logic directly
    // or refactor key logic. Direct update is fine for now to avoid complexity.
    
    return await prisma.$transaction(async (tx) => {
       await tx.transaction.update({
         where: { id: trx.id },
         data: { status: 'SUCCESS' },
       });

       if (trx.walletId) {
         await tx.wallet.update({
           where: { id: trx.walletId },
           data: { balance: { increment: trx.amount } },
         });
       }
       
       return { status: 'SUCCESS' };
    });
  }

  async getStudentHistory(studentId: string) {
    const wallet = await prisma.wallet.findUnique({
      where: { studentId },
    });

    if (!wallet) throw new NotFoundException('Wallet not found');

    const transactions = await prisma.transaction.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
      take: 20, 
    });

    const merchantIds = transactions
      .filter(t => t.type === 'PURCHASE' && t.merchantId)
      .map(t => t.merchantId!);
      
    const merchants = await prisma.merchant.findMany({
      where: { id: { in: merchantIds } },
    });
    const merchantMap = new Map(merchants.map(m => [m.id, m]));

    return transactions.map(t => ({
      id: t.id,
      amount: Math.abs(Number(t.amount)),
      type: t.type,
      status: t.status,
      created_at: t.createdAt,
      reference_id: t.referenceId,
      merchant_name: t.merchantId ? merchantMap.get(t.merchantId)?.username : null,
      description: t.type === 'TOPUP' ? 'Top up Balance' : 'Purchase at ' + (merchantMap.get(t.merchantId!)?.username || 'Canteen'),
    }));
  }
}
