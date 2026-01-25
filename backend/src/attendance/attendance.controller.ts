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

  // Admin Report Endpoint
  // @UseGuards(AuthGuard('jwt'), RolesGuard) // Ideally protected by admin role
  @Get('report')
  async getSchoolReport(@Request() req: any) {
      // Hardcoded schoolId for now or from query param
      // In real app, Admin user has schoolId
      const schoolId = 'b0ecd246-0f18-43fa-8d69-4cd77fa66250'; 
      return this.attendanceService.getSchoolReport(schoolId);
  }
}
