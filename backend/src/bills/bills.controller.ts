import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { BillsService } from './bills.service';
import { CreateBillDto } from './dto/create-bill.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('bills')
export class BillsController {
  constructor(private readonly billsService: BillsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('my-bills')
  getMyBills(@Request() req: any) {
    // Assuming parent login has linked students or we pass studentId.
    // For simplicity, let's assume the parent logs in as a student or key parent-student link.
    // Ideally parent fetches which student they are viewing.
    // But based on existing `TransactionsController`, it seems we handle `student` logic or `userId` map.
    // Let's check Auth logic. 
    // In `UsersService` or `AuthService`, `validateUser` returns payload.
    // If parent login, payload has `id` (parent id? student id?)
    // Let's assume for now `req.user.studentId` is available or we pass it as query/header.
    // Wait, verification phase showed using NIS 12345 to login. 
    // Let's double check AuthController return. 
    // Actually, parent logs in with NIS + Phone. 
    // AuthService validates and returns... `sub: student.id`. 
    // So req.user.userId IS the Student ID.
    return this.billsService.findAllByStudent(req.user.userId);
  }

  @Post()
  create(@Body() createBillDto: CreateBillDto) {
    return this.billsService.create(createBillDto);
  }

  @Get('admin')
  findAllForAdmin() {
    return this.billsService.findAllForAdmin();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post(':id/pay')
  pay(@Request() req: any, @Param('id') id: string) {
    return this.billsService.pay(id, req.user.userId);
  }
}
