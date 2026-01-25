import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, VisitStatus } from '@prisma/client';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitStatusDto } from './dto/update-visit-status.dto';

const prisma = new PrismaClient();

@Injectable()
export class VisitsService {
    async create(studentId: string, dto: CreateVisitDto) {
        return prisma.visitRequest.create({
            data: {
                studentId,
                visitDate: new Date(dto.visitDate),
                notes: dto.notes,
                status: VisitStatus.PENDING,
            },
        });
    }

    async findAllByStudent(studentId: string) {
        return prisma.visitRequest.findMany({
            where: { studentId },
            orderBy: { visitDate: 'desc' },
        });
    }

    async findAllForAdmin(schoolId?: string) {
        // Implementation note: If we want to filter by school, we need to join with Student.
        const where = schoolId ? { student: { schoolId } } : {};
        
        return prisma.visitRequest.findMany({
            where,
            include: {
                student: {
                   select: { name: true, nis: true, school: { select: { name: true } } }
                }
            },
            orderBy: { visitDate: 'desc' },
        });
    }

    async updateStatus(id: string, dto: UpdateVisitStatusDto) {
        const visit = await prisma.visitRequest.findUnique({ where: { id } });
        if (!visit) throw new NotFoundException('Visit not found');

        return prisma.visitRequest.update({
            where: { id },
            data: { status: dto.status },
        });
    }
}
