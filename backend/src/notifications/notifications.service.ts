import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class NotificationsService {
  async findAllByStudent(studentId: string) {
    return prisma.notification.findMany({
      where: { 
          OR: [
              { studentId: studentId },
              { studentId: null } // Global messages
          ]
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markAsRead(id: string) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async getUnreadCount(studentId: string) {
      return prisma.notification.count({
          where: {
              studentId,
              isRead: false,
          }
      });
  }

  async sendToStudentParent(studentId: string, title: string, message: string) {
    return prisma.notification.create({
      data: {
        studentId,
        title,
        message,
        isRead: false,
      },
    });
  }
}
