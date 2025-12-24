import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class StudentsService {
  async findAll() {
    return prisma.student.findMany({
      include: { school: true, wallet: true },
    });
  }

  async create(data: { name: string; nis: string; schoolId: string; parentPhone: string }) {
    // Also create a wallet for the student
    return prisma.student.create({
      data: {
        ...data,
        wallet: {
          create: {},
        },
      },
    });
  }

  async update(id: string, data: any) {
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) throw new NotFoundException('Student not found');

    return prisma.student.update({
      where: { id },
      data,
    });
  }
}
