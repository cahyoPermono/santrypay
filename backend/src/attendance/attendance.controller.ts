import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('scan')
  async scan(@Body('cardUid') cardUid: string) {
    return this.attendanceService.scanCard(cardUid);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my-attendance')
  async getMyAttendance(@Request() req: any) {
    // req.user is populated by JwtStrategy
    // Assuming req.user.studentId is available if logged in as parent/student
    // But Parent login might allow access to studentId differently.
    // In AuthStrategy, we put { userId, username, role, studentId? }
    // Let's assume req.user.studentId exists.
    return this.attendanceService.getMyAttendance(req.user.studentId);
  }
}
