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
    NotificationsModule, SchoolsModule, StudentsModule, CardsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
