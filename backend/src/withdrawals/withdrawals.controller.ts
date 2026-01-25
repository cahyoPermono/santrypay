import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { WithdrawalsService } from './withdrawals.service';
import { CreateWithdrawalDto } from './dto/create-withdrawal.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('withdrawals')
export class WithdrawalsController {
  constructor(private readonly withdrawalsService: WithdrawalsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('balance')
  getBalance(@Request() req: any) {
    // req.user.userId should be merchantId for merchant login
    return this.withdrawalsService.getBalance(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Request() req: any, @Body() createWithdrawalDto: CreateWithdrawalDto) {
    return this.withdrawalsService.create(req.user.userId, createWithdrawalDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my-history')
  getMyHistory(@Request() req: any) {
    return this.withdrawalsService.findAllByMerchant(req.user.userId);
  }

  // Admin Endpoints
  @Get('admin')
  findAllForAdmin() {
    return this.withdrawalsService.findAllForAdmin();
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: 'APPROVED' | 'REJECTED') {
    return this.withdrawalsService.updateStatus(id, status);
  }
}
