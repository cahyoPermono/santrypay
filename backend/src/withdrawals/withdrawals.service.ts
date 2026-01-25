import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, TransactionType, WithdrawalStatus } from '@prisma/client';
import { CreateWithdrawalDto } from './dto/create-withdrawal.dto';

const prisma = new PrismaClient();

@Injectable()
export class WithdrawalsService {
  async getBalance(merchantId: string) {
    // Calculate Total Revenue (Success Purchases)
    const revenueStats = await prisma.transaction.aggregate({
      where: {
        merchantId,
        type: 'PURCHASE',
        status: 'SUCCESS',
      },
      _sum: { amount: true },
    });
    // Purchase amounts are negative, so we take absolute value
    const totalRevenue = Math.abs(Number(revenueStats._sum.amount || 0));

    // Calculate Total Withdrawn (Approved Withdrawals)
    const withdrawalStats = await prisma.withdrawalRequest.aggregate({
        where: {
            merchantId,
            status: 'APPROVED',
        },
        _sum: { amount: true },
    });
    const totalWithdrawn = Number(withdrawalStats._sum.amount || 0);

    return {
      totalRevenue,
      totalWithdrawn,
      availableBalance: totalRevenue - totalWithdrawn,
    };
  }

  async create(merchantId: string, dto: CreateWithdrawalDto) {
    const balance = await this.getBalance(merchantId);
    
    if (dto.amount > balance.availableBalance) {
      throw new BadRequestException('Insufficient funds');
    }

    if (dto.amount < 10000) {
        throw new BadRequestException('Minimum withdrawal is 10.000');
    }

    return prisma.withdrawalRequest.create({
      data: {
        merchantId,
        amount: dto.amount,
        bankDetails: dto.bankDetails,
        status: 'PENDING',
      },
    });
  }

  async findAllByMerchant(merchantId: string) {
    return prisma.withdrawalRequest.findMany({
      where: { merchantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllForAdmin() {
    return prisma.withdrawalRequest.findMany({
      include: {
        merchant: {
          select: { name: true, username: true, school: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: WithdrawalStatus) {
    const request = await prisma.withdrawalRequest.findUnique({
        where: { id },
    });

    if (!request) throw new NotFoundException('Request not found');
    if (request.status !== 'PENDING') throw new BadRequestException('Request already processed');

    return prisma.$transaction(async (tx) => {
        const updated = await tx.withdrawalRequest.update({
            where: { id },
            data: { status },
        });

        if (status === 'APPROVED') {
            // Create a Transaction record for bookkeeping?
            // Optional: Depending on whether we want 'Transaction' table to be the single source of truth.
            // For now, let's keep it simple. The getBalance function uses WithdrawalRequest stats.
            // Use Transaction table if we want to show it in a unified history list.
            
            await tx.transaction.create({
                data: {
                    merchantId: request.merchantId,
                    amount: -request.amount, // Deducting? Or just tracking?
                    // Actually gettingBalance uses WithdrawalRequest table now, so this transaction entry is purely required 
                    // if we want to show it in "Transaction History".
                    // Let's create it as a record.
                    type: 'WITHDRAWAL', 
                    status: 'SUCCESS',
                    walletId: null, // No student wallet involved
                }
            })
        }

        return updated;
    });
  }
}
