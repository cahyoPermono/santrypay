import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

@Injectable()
export class SchoolsService {
  async findAll() {
    return prisma.school.findMany();
  }

  async create(data: { name: string; code: string; address?: string }) {
    return prisma.school.create({ data });
  }
}
