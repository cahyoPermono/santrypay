import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

const prisma = new PrismaClient();

@Injectable()
export class AttendanceService {
  constructor(private readonly notificationsService: NotificationsService) {}

  async scanCard(cardUid: string) {
    // 1. Find Student
    const student = await prisma.student.findUnique({
      where: { cardUid },
    });

    if (!student) {
      throw new NotFoundException('Student card not found');
    }

    // 2. Check existing attendance for today
    const now = new Date();
    // Normalize date to YYYY-MM-DD for uniqueness check
    // Actually Prisma Date type stores YYYY-MM-DD 00:00:00 UTC usually. 
    // Let's rely on Prisma to truncate if we pass a Date object to @db.Date field or manage it carefully.
    // Ideally: new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
    const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

    const existing = await prisma.attendance.findUnique({
      where: {
        studentId_date: {
          studentId: student.id,
          date: today,
        },
      },
    });

    if (!existing) {
      // CHECK IN
      const attendance = await prisma.attendance.create({
        data: {
          studentId: student.id,
          date: today,
          checkIn: now,
          status: 'PRESENT',
        },
      });

      // Send Notification
      await this.notificationsService.sendToStudentParent(
        student.id,
        'Absensi Masuk',
        `Ananda ${student.name} telah check-in pada ${now.toLocaleTimeString('id-ID')}`
      );

      return { type: 'CHECK_IN', time: now, name: student.name };
    } else {
      // CHECK OUT (or update check out if already checked out?)
      // Let's assume it updates checkout time.
      const attendance = await prisma.attendance.update({
        where: { id: existing.id },
        data: {
          checkOut: now,
        },
      });

      // Send Notification
      await this.notificationsService.sendToStudentParent(
        student.id,
        'Absensi Pulang',
        `Ananda ${student.name} telah check-out pada ${now.toLocaleTimeString('id-ID')}`
      );

      return { type: 'CHECK_OUT', time: now, name: student.name };
    }
  }

  async getMyAttendance(studentId: string) {
    return prisma.attendance.findMany({
      where: { studentId },
      orderBy: { date: 'desc' },
      take: 30,
    });
  }
}
