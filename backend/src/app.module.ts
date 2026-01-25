import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TransactionsModule } from './transactions/transactions.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SchoolsModule } from './schools.module';
import { StudentsModule } from './students.module';
import { CardsModule } from './cards.module';
import { VisitsModule } from './visits/visits.module';
import { WithdrawalsModule } from './withdrawals/withdrawals.module';


import { BillsModule } from './bills/bills.module';
import { ReportsModule } from './reports/reports.module';
import { AttendanceModule } from './attendance/attendance.module';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: 6379,
      },
    }),
    AuthModule,
    TransactionsModule,
    NotificationsModule, SchoolsModule, StudentsModule, CardsModule, VisitsModule,
    WithdrawalsModule,
    BillsModule,
    ReportsModule,
    AttendanceModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
