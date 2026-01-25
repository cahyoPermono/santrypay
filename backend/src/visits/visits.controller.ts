import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { VisitsService } from './visits.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitStatusDto } from './dto/update-visit-status.dto';

@Controller('visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async create(@Request() req: any, @Body() body: CreateVisitDto) {
    // Assuming req.user.userId is the Student ID (for Parent login)
    return this.visitsService.create(req.user.userId, body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my-visits')
  async getMyVisits(@Request() req: any) {
    return this.visitsService.findAllByStudent(req.user.userId);
  }

  // Admin routes - assumes generic JWT for now, or specific admin guard later
  @Get('admin')
  async getAllVisits() {
    return this.visitsService.findAllForAdmin();
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: UpdateVisitStatusDto) {
    return this.visitsService.updateStatus(id, body);
  }
}
