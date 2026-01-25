import { Body, Controller, Post, Get, UseGuards, Request } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('purchase')
  async purchase(@Request() req: any, @Body() body: { card_uid: string; amount: number }) {
    // req.user is populated by JwtStrategy
    const merchantId = req.user.userId; 
    return this.transactionsService.purchase(merchantId, body.card_uid, body.amount);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('merchant/history')
  async getMerchantHistory(@Request() req: any) {
    return this.transactionsService.getMerchantHistory(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('merchant/stats')
  async getMerchantStats(@Request() req: any) {
    return this.transactionsService.getMerchantStats(req.user.userId);
  }

  @Post('/topup/initiate')
  async initiateTopup(@Body() body: { student_id: string; amount: number }) {
    return this.transactionsService.initiateTopup(body.student_id, body.amount);
  }

  @Post('/webhook/payment')
  async paymentWebhook(@Body() body: any) {
    return this.transactionsService.handlePaymentWebhook(body);
  }

  @Get('/pending-topups')
  async getPendingTopups() {
    return this.transactionsService.getPendingTopups();
  }

  @Post('/:id/approve')
  async approveTopup(@Request() req: any) {
    // Should be admin guarded, but for now open or generic JWT
    return this.transactionsService.approveTopup(req.params.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('student/history')
  async getStudentHistory(@Request() req: any) {
    return this.transactionsService.getStudentHistory(req.user.userId);
  }
}
