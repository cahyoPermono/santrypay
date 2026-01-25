import { Controller, Get, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
// import { AuthGuard } from '@nestjs/passport'; // Allow public for demo simplicity if needed, but best to guard

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('summary')
  getSummary() {
    return this.reportsService.getSummary();
  }

  @Get('export')
  getExport() {
    return this.reportsService.getTransactionsForExport();
  }
}
